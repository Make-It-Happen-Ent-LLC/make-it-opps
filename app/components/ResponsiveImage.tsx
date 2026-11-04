import NextImage, { type ImageProps } from 'next/image';
/** Drive derivatives use the browser's native responsive image selection. */
export function ResponsiveImage(props: ImageProps) {
 if (typeof props.src !== 'string' || !/^\/media\/redesign\/.+-1280\.webp$/.test(props.src)) return <NextImage {...props}/>;
 const stem = props.src.replace(/-1280\.webp$/, '');
 return <picture style={{display:'contents'}}><source type="image/webp" srcSet={`${stem}-480.webp 480w, ${stem}-768.webp 768w, ${stem}-1280.webp 1280w`} sizes={props.sizes??'100vw'}/><NextImage {...props}/></picture>;
}
