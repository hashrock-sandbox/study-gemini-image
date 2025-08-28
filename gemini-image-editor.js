require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs").promises;
const sharp = require("sharp");
const path = require("path");

class GeminiImageEditor {
  constructor(apiKey) {
    if (!apiKey) {
      throw new Error("API key is required. Set GEMINI_API_KEY in your .env file");
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash-image-preview" 
    });
  }

  async loadImage(imagePath) {
    try {
      const imageBuffer = await fs.readFile(imagePath);
      const metadata = await sharp(imageBuffer).metadata();
      
      const imageBase64 = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(imagePath);
      
      return {
        inlineData: {
          data: imageBase64,
          mimeType: mimeType
        }
      };
    } catch (error) {
      throw new Error(`Failed to load image: ${error.message}`);
    }
  }

  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  async editImage(inputImagePath, prompt, outputPath) {
    try {
      console.log(`Loading image from: ${inputImagePath}`);
      const imageData = await this.loadImage(inputImagePath);
      
      console.log(`Processing with prompt: "${prompt}"`);
      const result = await this.model.generateContent([
        prompt,
        imageData
      ]);

      const response = await result.response;
      
      if (!response.candidates || response.candidates.length === 0) {
        throw new Error("No response generated");
      }

      const candidate = response.candidates[0];
      
      if (!candidate.content || !candidate.content.parts) {
        throw new Error("Invalid response structure");
      }

      let savedFiles = [];
      
      for (let i = 0; i < candidate.content.parts.length; i++) {
        const part = candidate.content.parts[i];
        
        if (part.text) {
          console.log("Response text:", part.text);
        }
        
        if (part.inlineData && part.inlineData.data) {
          const outputFilePath = outputPath || `output_${Date.now()}_${i}.png`;
          const imageBuffer = Buffer.from(part.inlineData.data, 'base64');
          
          await sharp(imageBuffer)
            .png()
            .toFile(outputFilePath);
          
          console.log(`Image saved to: ${outputFilePath}`);
          savedFiles.push(outputFilePath);
        }
      }

      if (savedFiles.length === 0) {
        console.log("No images were generated in the response");
      }

      return {
        text: response.text(),
        savedFiles: savedFiles
      };
    } catch (error) {
      console.error("Error during image editing:", error.message);
      throw error;
    }
  }

  async multiImageFusion(imagePaths, prompt, outputPath) {
    try {
      console.log(`Loading ${imagePaths.length} images for fusion`);
      const images = [];
      
      for (const imagePath of imagePaths) {
        const imageData = await this.loadImage(imagePath);
        images.push(imageData);
      }
      
      const content = [prompt, ...images];
      
      console.log(`Processing fusion with prompt: "${prompt}"`);
      const result = await this.model.generateContent(content);
      const response = await result.response;
      
      if (!response.candidates || response.candidates.length === 0) {
        throw new Error("No response generated");
      }

      const candidate = response.candidates[0];
      let savedFiles = [];
      
      if (candidate.content && candidate.content.parts) {
        for (let i = 0; i < candidate.content.parts.length; i++) {
          const part = candidate.content.parts[i];
          
          if (part.text) {
            console.log("Response text:", part.text);
          }
          
          if (part.inlineData && part.inlineData.data) {
            const outputFilePath = outputPath || `fusion_output_${Date.now()}_${i}.png`;
            const imageBuffer = Buffer.from(part.inlineData.data, 'base64');
            
            await sharp(imageBuffer)
              .png()
              .toFile(outputFilePath);
            
            console.log(`Fused image saved to: ${outputFilePath}`);
            savedFiles.push(outputFilePath);
          }
        }
      }

      return {
        text: response.text(),
        savedFiles: savedFiles
      };
    } catch (error) {
      console.error("Error during image fusion:", error.message);
      throw error;
    }
  }
}

module.exports = GeminiImageEditor;