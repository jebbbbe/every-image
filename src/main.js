import * as imgData from "./images/manifest";

let images = [
	imgData.x2,
	imgData.x4,
	imgData.x8,
	imgData.x16,
	imgData.x32,
	imgData.x64,
];
for (let i = 0; i < images.length; i++) {
	const sample = images[i];
	addImageToDiv(sample.index, "image-container", sample.x, sample.y);
}
console.log("");
console.log(hexBigInt);
console.log(imageDataArray);

function bigIntToImageData(hexBigInt, width = 2, height = 2) {
	const pixelCount = width * height;
	const pixelData = new Uint8ClampedArray(pixelCount * 4); // RGBA format

	for (let i = 0; i < pixelCount; i++) {
		let shiftAmount = BigInt((pixelCount - 1 - i) * 24); // Each pixel is 3 bytes (24 bits)
		let pixelValue = (hexBigInt >> shiftAmount) & BigInt(0xffffff); // Extract 24-bit RGB

		// Extract individual color channels
		let r = Number((pixelValue >> BigInt(16)) & BigInt(0xff)); // Red
		let g = Number((pixelValue >> BigInt(8)) & BigInt(0xff)); // Green
		let b = Number(pixelValue & BigInt(0xff)); // Blue

		// Store RGBA values
		let j = i * 4;
		pixelData[j] = r;
		pixelData[j + 1] = g;
		pixelData[j + 2] = b;
		pixelData[j + 3] = 255; // Full opacity
	}

	return pixelData;
}

function imageDataToBlobURL(imageDataArray, width = 2, height = 2) {
	return new Promise((resolve, reject) => {
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");

		// Create ImageData object and put it on canvas
		const imageData = new ImageData(imageDataArray, width, height);
		ctx.putImageData(imageData, 0, 0);

		// Convert canvas to Blob and create URL
		canvas.toBlob((blob) => {
		if (blob) {
			resolve(URL.createObjectURL(blob));
		} else {
			reject(new Error("Failed to create Blob URL"));
		}
		}, "image/png");
	});
}

async function addImageToDiv(bigIntHex, targetDivId, width = 2, height = 2) {
	const imageDataArray = bigIntToImageData(bigIntHex, width, height);
	const blobURL = await imageDataToBlobURL(imageDataArray, width, height);

	// Create an <img> element
	const img = document.createElement("img");
	img.src = blobURL;
	// img.width = width * 50;
	// img.height = height * 50;

	const targetDiv = document.getElementById(targetDivId);
	if (targetDiv) {
		targetDiv.appendChild(img);
	} else {
		console.error("Target div not found");
	}
}
