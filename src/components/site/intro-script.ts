/*
 * Runs in <head> before the first paint. The desk intro plays only on the home page, on a large
 * landscape screen, once per tab and never with reduced motion. When it plays, this places the
 * page inside the monitor (see .intro rules in globals.css) and Intro.tsx takes it from there.
 * If the app never starts, the page is released after six seconds anyway.
 */
export const introScript = `(function(){try{
var d=document.documentElement,p=location.pathname.replace(/\\/$/,"");
if(!/^\\/(es|en)$/.test(p))return;
if(sessionStorage.getItem("cg-intro"))return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var w=innerWidth,h=innerHeight;if(w<1024||h<600||w<h)return;
var s=0.42;
d.style.setProperty("--intro-s",s);
d.style.setProperty("--intro-x",(w*(1-s)/2)+"px");
d.style.setProperty("--intro-y",(h*0.15)+"px");
d.classList.add("intro");
setTimeout(function(){if(!d.dataset.introRunning)d.classList.remove("intro")},6000);
}catch(e){}})();`;
