import { getImageProps } from "next/image";
import type { ComponentPropsWithoutRef } from "react";

type PhotoProps = Omit<ComponentPropsWithoutRef<"img">, "srcSet"> & {
  src: string;
  alt: string;
  sizes: string;
};

const widths = [96, 160, 256, 320, 480, 640, 960, 1200, 1600];

function sources(src: string, sizes: string) {
  // Let Cloudinary resize its own uploads. Never proxy arbitrary remote URLs.
  if (/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/v\d+\//.test(src)) {
    const resize = (width: number) => src.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
    return { src: resize(640), srcSet: widths.map(w => `${resize(w)} ${w}w`).join(", ") };
  }
  if (/^\/images\/[^?#]+\.(jpe?g|png|webp)$/i.test(src)) {
    const { props } = getImageProps({ src, alt: "", sizes, fill: true });
    return { src: props.src, srcSet: props.srcSet };
  }
  return { src };
}

export default function ProductPhoto({ src, sizes, alt, ...rest }: PhotoProps) {
  return <img loading="lazy" decoding="async" {...rest} alt={alt} sizes={sizes} {...sources(src, sizes)} />;
}
