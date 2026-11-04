'use client';
import { Children, cloneElement, isValidElement, useEffect, type ReactNode, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function split(children: ReactNode): ReactNode {
 return Children.map(children, child => {
  if (typeof child === 'string') return child.split(/(\s+)/).map((word,i) => /^\s+$/.test(word) ? word : <span className="nm-word" key={i}>{[...word].map((char,j)=><span className="nm-char" key={j}>{char}</span>)}</span>);
  if (isValidElement<{children?:ReactNode}>(child) && child.props.children) return cloneElement(child, {}, split(child.props.children));
  return child;
 });
}
export function Reveal({children,className,as:Tag='h2'}:{children:ReactNode;className?:string;as?:'h2'|'h3'|'p'}){
 const text=(nodes:ReactNode):string=>Children.toArray(nodes).map(node=>typeof node==='string'||typeof node==='number'?String(node):isValidElement<{children?:ReactNode}>(node)?node.type==='br'?' ':text(node.props.children):'').join('');
 return <Tag className={className} data-reveal aria-label={text(children)}><span aria-hidden="true">{split(children)}</span></Tag>;
}

export function useNomaMotion(root:RefObject<HTMLDivElement|null>,setProcess:(index:number)=>void){
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);
  const el=root.current;
  if(!el)return;
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const ctx=gsap.context(()=>{
    gsap.timeline({defaults:{ease:'power3.out'}})
     .from('.nm-hero-visual',{clipPath:'inset(18% 18% 18% 18% round 18px)',scale:1.1,duration:1.3})
     .fromTo('.nm-hero-title h1,.nm-hero-title .nm-script',{opacity:0,y:45},{opacity:1,y:0,duration:.85},.85)
     .fromTo('.nm-hero-title>.nm-mono,.nm-hero-description,.nm-hero-bottom',{opacity:0,y:18},{opacity:1,y:0,stagger:.1,duration:.7},1)
     .fromTo('.nm-frame-picker>button',{opacity:0,x:25},{opacity:1,x:0,stagger:.065,duration:.65,clearProps:'opacity,transform'},1);
    gsap.fromTo('.nm-hero-visual',{scale:1,opacity:1},{scale:.965,opacity:.55,immediateRender:false,ease:'none',scrollTrigger:{trigger:'.nm-about',start:'top bottom',end:'top top',scrub:true}});
    gsap.fromTo('.nm-hero-title,.nm-hero-description,.nm-hero-bottom,.nm-frame-picker',{y:0,opacity:1},{y:-80,opacity:0,immediateRender:false,ease:'none',scrollTrigger:{trigger:'.nm-about',start:'top bottom',end:'top 20%',scrub:true}});
    el.querySelectorAll<HTMLElement>('[data-reveal]').forEach(heading=>{
     gsap.from(heading.querySelectorAll('.nm-char'),{yPercent:120,duration:.75,stagger:.012,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 90%',toggleActions:'play none none reverse'}});
    });
    const montage=gsap.timeline({scrollTrigger:{trigger:'.nm-mosaic',start:'top top',end:'bottom bottom',scrub:.65}});
    montage.fromTo('.nm-controller',{y:65,scale:.9,opacity:0},{y:0,scale:1,opacity:1,duration:.42,ease:'power2.out'},.08)
     .fromTo('.nm-mosaic-scrim',{opacity:.18},{opacity:.3,duration:.5},.48)
     .from('.nm-mosaic-line>span',{yPercent:125,opacity:0,stagger:.07,duration:.27,ease:'power2.out'},.65)
     .from('.nm-mosaic-copy>.nm-link,.nm-mosaic-mark',{opacity:0,x:35,duration:.3},.75);
    gsap.fromTo('.nm-film video',{clipPath:'inset(0 17% round 14px)'},{clipPath:'inset(0 0% round 10px)',ease:'none',scrollTrigger:{trigger:'.nm-film',start:'top 75%',end:'top 5%',scrub:.5}});

    el.querySelectorAll<HTMLElement>('.nm-portrait,.nm-blue-panel,.nm-principles article,.nm-note-list>a').forEach(card=>{
     gsap.from(card,{opacity:0,y:30,duration:.85,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 92%',toggleActions:'play none none reverse'}});
    });
    gsap.from('.nm-footer-letter',{yPercent:120,stagger:.08,duration:1,ease:'power3.out',scrollTrigger:{trigger:'.nm-footer-title',start:'top 90%',once:true}});
   },el);
   return()=>ctx.revert();
  });
  mm.add('(min-width: 1001px) and (prefers-reduced-motion: no-preference)',()=>{
   let last=-1;
   const st=ScrollTrigger.create({trigger:el.querySelector('.nm-process'),start:'top top',end:'bottom bottom',onUpdate:self=>{
    const next=Math.min(3,Math.floor(self.progress*4));
    if(next!==last){last=next;setProcess(next);}
   }});
   return()=>st.kill();
  });
  const refresh=()=>ScrollTrigger.refresh();
  const resize=new ResizeObserver(refresh);
  // Accordion changes move subsequent scroll chapters.
  el.querySelectorAll('.nm-services,.nm-faq-list').forEach(n=>resize.observe(n));
  document.fonts.ready.then(refresh);
  return()=>{resize.disconnect();mm.revert();};
 },[root,setProcess]);
}
