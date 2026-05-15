import { generateScript } from "@/configs/AiModel";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { topic } = await req.json();

    console.log("Received topic:", topic);

    // Your exact original prompt with minimal change
    const SCRIPT_PROMPT = `write a two different script for 30 seconds video on Topic:${topic},
Do not add Scene description
Do not Add Anything in Braces, Just return the plain story in text
Give me response in JSON format and follow the schema
-{
scripts: [
{
content:''
},
],
}`;

    console.log("Sending prompt:", SCRIPT_PROMPT);

    const result = await generateScript.sendMessage(SCRIPT_PROMPT);
    console.log("Got result:", !!result);

    const resp = result?.response?.text();
    console.log("Raw response:", resp);

    if (!resp) {
      throw new Error("No response from AI");
    }

    const parsedResp = JSON.parse(resp);
    console.log("Parsed response:", parsedResp);

    return NextResponse.json(parsedResp);
  } catch (error) {
    console.error("Full error:", error);
    return NextResponse.json(
      {
        error: "Script generation failed",
        details: error.message,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
}
