import React, { forwardRef } from "react"

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  width?: number | string
  height?: number | string
}

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  ({ src, alt, width, height, className, style, ...props }, ref) => {
    return (
      <img
        ref={ref}
        src={src as string}
        alt={alt}
        width={width}
        height={height}
        className={className}
        style={{
          objectFit: "cover",
          ...style,
        }}
        {...props}
      />
    )
  }
)

Image.displayName = "Image"
