# [EveryImage](https://every-iamge.com)

A website for exploring every possible image through an infinite scrolling interface.

## Image Representation

Each image is represented as a bit field using JavaScript's `BigInt` type. An array of unsigned integer pixel values can be encoded as a single arbitrary-precision integer and decoded back into pixel data.

For a 24-bit RGB image, the total number of possible images is:

```text
N = 2^(width × height × 24)
```

A 100 × 100 image therefore has `2^240000` possible configurations.

Every possible image corresponds to a unique integer between `0` and `N - 1`.

Images are generated on demand in the browser without requiring a stored image dataset.

## Image Ordering

### Numeric Order

Images are ordered sequentially by their integer representation:

- `0` — solid black
- `N - 1` — solid white

This ordering produces localized changes in pixel values as arithmetic carries propagate through the bit field. It is not very interesting to scroll through

### Bijective Order

Images can be reordered using an invertible affine mapping:

```text
f(x) = (ax + b) mod N
```

Provided that `a` and `N` are coprime, the mapping is bijective. Every possible image appears exactly once, and the original index of any image can be recovered.

### Composed Mappings

The final image ordering is constructed by composing two bijective mappings:

```text
f(x) = f₂(f₁(x))
```

- The first mapping controls the sequence of images across the full image space, including the distribution of arithmetic carries across pixels.
- The second mapping transforms the resulting image values, introducing additional visual variation.

The coefficients of each mapping can be selected to control the visual characteristics of the sequence while preserving its bijective properties.

To begin the sequence with a specific image, the offset of the first mapping can be calculated by applying the inverse of the second mapping to the desired starting image.

## Image Navigation

The invertibility of the composed mapping allows any image to be located within the sequence:

```text
f⁻¹(x) = f₁⁻¹(f₂⁻¹(x))
```

Selected images can be encoded, mapped back to their corresponding indices, and sorted numerically.

This provides an alternative to proportional navigation through the image space, allowing users to jump between recognizable images rather than arbitrary positions dominated by visual noise.

## Browser Implementation

The application generates and displays images entirely in the browser.

- Arbitrary-precision integer arithmetic
- On-demand image generation
- Asynchronous generation queues
- Blob-based image caching
- Virtualized infinite scrolling
- Adjustable image resolution
