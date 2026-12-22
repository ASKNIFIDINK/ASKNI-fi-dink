// خادم تجريبي آمن نسبيًا: لا تضع مفتاح API في ملف HTML أو في المتصفح.
const express = require("express");
const OpenAI = require("openai");

const app = express();
app.use(express.json({ limit: "20kb" }));
app.use(express.static("public"));

const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;

app.post("/api/chat", async (req, res) => {
  const message = String(req.body?.message || "").trim();
  if (!message || message.length > 2000) {
    return res.status(400).json({ error: "invalid_message" });
  }

  if (!client) {
    return res.json({
      reply: "الموقع يعمل حالياً، لكن لم يتم ربط مفتاح ذكاء اصطناعي بعد."
    });
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      instructions:
        'أنت مساعد تثقيفي إسلامي اسمه "اسألني في دينك". أجب بالعربية الفصحى أو الدارجة الجزائرية بحسب أسلوب السائل. التزم بالأدب والحياد بين المذاهب. لا تختلق آية أو حديثًا أو حكمًا. عند الاستشهاد اذكر السورة ورقم الآية أو مصدر الحديث ودرجته إذا كنت متأكدًا. إذا لم تتأكد فقل بوضوح إنك غير متأكد ولا تنسب الكلام إلى الدين. المسائل الخلافية أو الفتاوى الشخصية أو الطلاق والميراث والمعاملات المعقدة تُحال إلى عالم موثوق أو جهة إفتاء. لا تدّع أنك عالم أو مفتي. اجعل الجواب واضحًا ومختصرًا.',
      input: message
    });
    res.json({
      reply: response.output_text || "تعذر إعداد إجابة واضحة، يُرجى إعادة صياغة السؤال."
    });
  } catch (err) {
    console.error("AI request failed:", err.message);
    res.status(502).json({ error: "assistant_unavailable" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
 console.log("Server running on port " + port);
});
