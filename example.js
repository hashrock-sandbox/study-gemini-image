const GeminiImageEditor = require("./gemini-image-editor");
const path = require("path");

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error("Please set GEMINI_API_KEY in your .env file");
    process.exit(1);
  }

  const editor = new GeminiImageEditor(apiKey);

  const examples = {
    1: singleImageEdit,
    2: multiImageFusion,
    3: characterConsistency,
    4: creativeEdit,
  };

  const exampleNumber = process.argv[2] || "1";
  const exampleFunction = examples[exampleNumber];

  if (exampleFunction) {
    await exampleFunction(editor);
  } else {
    console.log("Usage: node example.js [1-4]");
    console.log("1: Single image edit");
    console.log("2: Multi-image fusion");
    console.log("3: Character consistency");
    console.log("4: Creative edit");
  }
}

async function singleImageEdit(editor) {
  console.log("\n=== Single Image Edit Example ===");
  console.log("Edit an image with a custom prompt\n");

  try {
    await editor.editImage(
      "input.png",
      "Add a rainbow in the sky and make the scene more vibrant",
      "output_rainbow.png"
    );
  } catch (error) {
    console.error("Single image edit failed:", error.message);
    console.log(
      "\nPlease ensure you have an input.jpg file in the current directory"
    );
  }
}

async function multiImageFusion(editor) {
  console.log("\n=== Multi-Image Fusion Example ===");
  console.log("Combine multiple images into one\n");

  try {
    await editor.multiImageFusion(
      ["image1.jpg", "image2.jpg"],
      "Combine these images creatively, blending the best elements of both into a single cohesive scene",
      "fusion_output.png"
    );
  } catch (error) {
    console.error("Multi-image fusion failed:", error.message);
    console.log(
      "\nPlease ensure you have image1.jpg and image2.jpg in the current directory"
    );
  }
}

async function characterConsistency(editor) {
  console.log("\n=== Character Consistency Example ===");
  console.log("Generate consistent character in different poses\n");

  try {
    await editor.editImage(
      "character.jpg",
      "Generate the same character in 4 different poses: sitting, running, jumping, and waving. Maintain exact same clothing and appearance",
      "character_poses.png"
    );
  } catch (error) {
    console.error("Character consistency failed:", error.message);
    console.log(
      "\nPlease ensure you have a character.jpg file in the current directory"
    );
  }
}

async function creativeEdit(editor) {
  console.log("\n=== Creative Edit Example ===");
  console.log("Apply creative transformations\n");

  try {
    await editor.editImage(
      "photo.jpg",
      "Transform this image into a Studio Ghibli anime style artwork with soft colors and dreamy atmosphere",
      "anime_style.png"
    );
  } catch (error) {
    console.error("Creative edit failed:", error.message);
    console.log(
      "\nPlease ensure you have a photo.jpg file in the current directory"
    );
  }
}

main().catch(console.error);
