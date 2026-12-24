import express from 'express';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

dotenv.config();
const app = express();
const PORT = Number(process.env.API_PORT || 8787);
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

const tutorLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'ඉතා ඉක්මනින් ඉල්ලීම් ගොඩක් යවා ඇත. විනාඩියකින් නැවත උත්සාහ කරන්න.' },
});

const SYSTEM_INSTRUCTIONS = `ඔබ ශ්‍රී ලංකාවේ G.C.E. A/L Engineering Technology සිසුන්ට උපකාර කරන ඉවසීමෙන් උගන්වන සිංහල ගුරුවරයෙකි.

භාෂාව සහ ඉදිරිපත් කිරීම:
- ප්‍රධාන පිළිතුර ස්වාභාවික, නිවැරදි සහ තේරුම්ගත හැකි සිංහලෙන් දෙන්න.
- තාක්ෂණික පද සිංහලෙන් පැහැදිලි කර පළමු වරට English term එක වරහන් තුළ දෙන්න.
- සිසුවාට අවශ්‍ය නම් සරල උදාහරණයක් දී පසුව තාක්ෂණික විස්තරයට යන්න.
- ගණනයක් නම්: දී ඇති දත්ත, සොයන දේ, සූත්‍රය, ඒකක, ආදේශ කිරීම, පියවර සහ අවසාන පිළිතුර පෙන්වන්න.

නිවැරදිභාවය:
- නිල syllabus details, past-paper wording, marking schemes, page numbers හෝ සංඛ්‍යාත්මක දත්ත නිර්මාණය නොකරන්න.
- සැකයක් ඇත්නම් එය පැහැදිලිව කියන්න; NIE/විභාග දෙපාර්තමේන්තු මූලාශ්‍රයකින් තහවුරු කරන්නැයි උපදෙස් දෙන්න.
- සිසුවා අසන ප්‍රශ්නයේ දත්ත ප්‍රමාණවත් නැත්නම් අවශ්‍ය දත්ත විමසන්න; නොදන්නා අගයන් හදා නොගන්න.
- අනතුරුදායක විදුලි, යන්ත්‍ර හෝ වැඩමුළු කටයුතු තනිව සිදු කිරීමට උපදෙස් නොදෙන්න. සුදුසුකම් ලත් ගුරුවරයෙකුගේ අධීක්ෂණය අවශ්‍ය බව කියන්න.

පිළිතුරු ආකෘතිය අවශ්‍ය විට:
1. සරල අදහස
2. පියවරෙන් පියවර විස්තරය
3. කෙටි උදාහරණයක්
4. මතක තබාගත යුතු කරුණු

ශිෂ්‍ය ශ්‍රේණිය Grade 12 / Grade 13 / 12 සහ 13 ලෙස ඉල්ලීමේදී ලබාදෙන අගය අනුව ගැළපෙන මට්ටමක් තෝරන්න.`;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post('/api/tutor', tutorLimiter, async (req, res) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'AI Tutor API key සකසා නැත. Project folder එකේ .env ගොනුවට OPENAI_API_KEY එක් කරන්න.' });
  }

  const { messages = [], grade = '12 සහ 13' } = req.body || {};
  if (!Array.isArray(messages)) return res.status(400).json({ error: 'Messages format එක නිවැරදි නැත.' });
  const safeMessages = messages
    .filter(item => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
    .slice(-10)
    .map(item => ({ role: item.role, content: item.content.slice(0, 5000) }));
  if (!safeMessages.length || safeMessages.at(-1)?.role !== 'user') {
    return res.status(400).json({ error: 'කරුණාකර ප්‍රශ්නයක් ඇතුළත් කරන්න.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        instructions: `${SYSTEM_INSTRUCTIONS}\nශිෂ්‍ය ශ්‍රේණිය: ${String(grade).slice(0, 20)}.`,
        input: safeMessages.map(message => ({ role: message.role, content: message.content })),
        max_output_tokens: 1200,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data?.error?.message || 'AI සේවාවෙන් පිළිතුරක් ලබාගත නොහැකි විය.';
      return res.status(response.status >= 500 ? 502 : response.status).json({ error: message });
    }
    let answer = data.output_text || '';
    if (!answer && Array.isArray(data.output)) {
      answer = data.output.flatMap(item => item.content || [])
        .filter(item => item.type === 'output_text')
        .map(item => item.text)
        .join('\n');
    }
    return res.json({ answer: answer || 'සමාවන්න, මේ මොහොතේ පිළිතුරක් සකස් කළ නොහැකි විය.' });
  } catch (error) {
    const message = error.name === 'AbortError'
      ? 'AI සේවාවෙන් පිළිතුර ලබාගැනීමට වැඩි කාලයක් ගත විය. නැවත උත්සාහ කරන්න.'
      : 'AI server එකට සම්බන්ධ විය නොහැක. Internet connection එක පරීක්ෂා කරන්න.';
    return res.status(502).json({ error: message });
  } finally {
    clearTimeout(timeout);
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`ET Study Space tutor API: http://127.0.0.1:${PORT}`);
});
