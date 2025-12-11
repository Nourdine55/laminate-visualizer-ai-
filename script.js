{\rtf1\ansi\ansicpg1252\cocoartf2639
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 document.addEventListener("DOMContentLoaded", () => \{\
  const canvas = new fabric.Canvas("canvas");\
  let floorMask;\
\
  async function initAI() \{\
    const vision = await TasksVision.FilesetResolver.forVisionTasks(\
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"\
    );\
    return await TasksVision.ImageSegmenter.createFromOptions(vision, \{\
      baseOptions: \{\
        modelAssetPath:\
          "https://storage.googleapis.com/mediapipe-assets/room_segmentation.tflite",\
      \},\
      outputCategoryMask: true,\
    \});\
  \}\
\
  let segmenter;\
  initAI().then((s) => segmenter = s);\
\
  document.getElementById("upload").onchange = async function(e) \{\
    const file = e.target.files[0];\
    const reader = new FileReader();\
\
    reader.onload = async function(f) \{\
      canvas.clear();\
      fabric.Image.fromURL(f.target.result, async (img) => \{\
        img.scaleToWidth(900);\
        canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));\
\
        const input = document.createElement("img");\
        input.src = f.target.result;\
        await input.decode();\
\
        const result = await segmenter.segment(input);\
        const mask = result.categoryMask;\
\
        const floorCanvas = document.createElement("canvas");\
        floorCanvas.width = mask.width;\
        floorCanvas.height = mask.height;\
        const ctx = floorCanvas.getContext("2d");\
        const imageData = ctx.createImageData(mask.width, mask.height);\
\
        for (let i = 0; i < mask.data.length; i++) \{\
          const isFloor = mask.data[i] === 2; // floor\
          imageData.data[i*4+0] = 0;\
          imageData.data[i*4+1] = 0;\
          imageData.data[i*4+2] = 0;\
          imageData.data[i*4+3] = isFloor ? 255 : 0;\
        \}\
\
        ctx.putImageData(imageData, 0, 0);\
        floorMask = floorCanvas;\
      \});\
    \};\
    reader.readAsDataURL(file);\
  \};\
\
  const laminates = ["textures/lam1.jpg","textures/lam2.jpg","textures/lam3.jpg"];\
  const container = document.getElementById("laminates");\
  laminates.forEach(src => \{\
    const img = document.createElement("img");\
    img.src = src;\
    img.onclick = () => applyLaminate(src);\
    container.appendChild(img);\
  \});\
\
  function applyLaminate(src) \{\
    if (!floorMask) \{\
      alert("Please upload a photo and wait a few seconds for AI to detect floor.");\
      return;\
    \}\
    fabric.Image.fromURL(src, function(texture) \{\
      texture.scaleToWidth(900);\
      texture.opacity = 0.75;\
      const maskImg = new fabric.Image(floorMask, \{selectable:false, absolutePositioned:true\});\
      texture.clipPath = maskImg;\
      canvas.add(texture);\
      canvas.renderAll();\
    \});\
  \}\
\
  document.getElementById("download").onclick = function() \{\
    const dataURL = canvas.toDataURL("image/jpeg");\
    const a = document.createElement("a");\
    a.href = dataURL;\
    a.download = "laminate-floor.jpg";\
    a.click();\
  \};\
\});}