const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
  ChatSession,
} = require("@google/generative-ai");

const apikey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apikey);

const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const generationConfig = {
  temperature: 1,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 8192,
  responseMimeType: "application/json",
};

export const generateScript = model.startChat({
  generationConfig,
  history: [
    {
      role: "user",
      parts: [
        {
          text: "write a two different script for 30 seconds video on Topic:Kids Story",
        },
      ],
    },
    {
      role: "model",
      parts: [
        {
          text: '```json\n{\n "scripts": [\n  {\n    "script": "Once upon a time, in a small village, there lived a curious little}',
        },
      ],
    },
  ],
});

export const GenerateImageScript = model.startChat({
  generationConfig,
  history: [
    {
      role: "user",
      parts: [
        {
          text: "Generate a prompt of Cinematic style with all details for each script",
        },
      ],
    },
    {
      role: "model",
      parts: [
        {
          text: '```json\n[\n {\n \"imagePrompt\":"{style} style image of ANNA in the living room, now with a faint, hopeful smile gracing her lips. She is carefully placing the small wooden bird on a mantelpiece. Next to the bird, a framed photograph clearly shows her smiling father. The fireplace beside them crackles warmly, and the rain seen through the window appears softer, gentler, imbuing the scene with a sense of peace and resolution." }, {\n \"sceneContent\": "Anna looks up, a faint smile. She places the bird on the mantelpiece, next to a photo of her father. The fireplace crackles. The rain outside softens. A sense of peace."]```',
        },
      ],
    },
  ],
});
