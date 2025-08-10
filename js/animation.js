
document.fonts.ready.then(() => {
  gsap.registerPlugin(ScrollTrigger, SplitText, CSSRulePlugin, Flip)


  const split4 = new SplitType(".about__text", { types: "words, chars" });

  gsap.timeline(
    {
      duration: 4,
      scrollTrigger: {
        trigger: ".about",
        start: "top top",
        end: "bottom top",
        scrub: true,
        pin: ".about__text",
        pinSpacing: false
      }
    }
  ).from(split4.chars, {
    autoAlpha: 0,
    yPercent: "random(100, 30)",
    rotation: "random(-30, 30)",
    ease: "back.out",
    stagger: 0.01,

  }).from(".about__bloob--01", { autoAlpha: 0, duration: 1.6, scale: 0.5, ease: "back.out" }, 2)
    .from(".about__bloob--02", { autoAlpha: 0, duration: 1.6, scale: 0.5, ease: "back.out" }, 3.5)
    .from(".about__bloob--05", { autoAlpha: 0, duration: 1.6, scale: 0.5, ease: "back.out" }, 3.5)
    .from(".about__bloob--03", { autoAlpha: 0, duration: 1.6, scale: 0.5, ease: "back.out" }, 3.5)
    .from(".about__bloob--04", { autoAlpha: 0, duration: 1.6, scale: 0.5, ease: "back.out" }, 3.5)

  const tl = gsap.timeline();

  tl
    .fromTo(".firstscreen__wrapper", {
      opacity: 0,
      x: 100,

    }, { opacity: 1, duration: 1, x: 0, ease: "back.inOut" })

    .to(".l01", {
      duration: 0.3,
      scrambleText: { text: "Hide", chars: "abcdefghijklmnopqrstuvwxyz", speed: 0.3 }
    }, "+=0.5")

    .to(".l02", {
      duration: 0.3,
      scrambleText: { text: "Zone", chars: "abcdefghijklmnopqrstuvwxyz", speed: 0.3 }
    }, "+=0.2")

    .fromTo(".firstscreen__subtext", { y: 100, duration: .5, opacity: 0 }, { y: 0, opacity: 1, ease: "back.out", duration: .5 })

  const scrollSection = document.querySelector('.scroll');
  const mainScroll = document.querySelector('.main__scroll');
  const totalX = mainScroll.scrollWidth - window.innerWidth;
  let split1 = new SplitText(".ta01", { type: "chars, words" });
  let split2 = new SplitText(".ta02 span", { type: "chars, words" });
  const tl1 = gsap.timeline({
    scrollTrigger: {
      trigger: scrollSection,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      pin: true,
      pinSpacing: false
    }
  });

  tl1.to(mainScroll, {
    x: -totalX,
    ease: 'none',
    duration: 3.5
  }, 0);

  tl1.from(".h01", {
    y: 100, x: -100, autoAlpha: 0, duration: 1.2, ease: "back.out"
  }, 0);

  tl1.from(".b01", {
    y: -100, x: -100, autoAlpha: 0, duration: 1.2, ease: "back.out"
  }, 0.05);

  tl1.from(split1.chars, {
    yPercent: "random(100, 30)",
    rotation: "random(-30, 30)",
    ease: "back.out",
    duration: 1.2,
    autoAlpha: 0,
    stagger: {
      amount: 0.1,
      from: "random"
    }
  }, 0);
  tl1.to(".ta01", { autoAlpha: 0, y: 100, duration: 1.1, ease: "back.out" }, 1);

  tl1.from(".h02", { x: -200, y: 80, autoAlpha: 0, duration: 1.2, ease: "back.out" }, 1.3)
  tl1.from(".b02", { autoAlpha: 0, duration: 1.3, ease: "back.out" }, 1.3)
  tl1.from(".ta02 h1", { autoAlpha: 0, duration: 1.3, ease: "back.out", x: 300 }, 1.3)
  tl1.from(split2.chars, {
    autoAlpha: 0, duration: 0.8, ease: "back.out", y: 300, stagger: {
      amount: 0.1,
      from: "random"
    }
  }, 1.3)



  tl1.from(".ta03 h1", { duration: 1.2, ease: "back.out", x: 300, autoAlpha: 0 }, 2.3)
  tl1.from(".ta03 span", { duration: 1.2, ease: "back.out", x: -300, autoAlpha: 0 }, 2.3)

  gsap.registerPlugin(ScrambleTextPlugin);

  const layers = [
    { selector: ".d02", factor: 40 },
    { selector: ".d04", factor: 30 },
    { selector: ".d01", factor: 20 },
    { selector: ".d03", factor: 10 },
  ];
  if (window.innerWidth > 1280) {
    function updateParallax({ clientX, clientY }) {
      const x = clientX - window.innerWidth
      const y = clientY - window.innerHeight

      layers.forEach(({ selector, factor }) => {
        gsap.to(selector, {
          x: x / factor,
          y: y / factor,
          ease: "back.out(1.7)",
          duration: 1,
        });
      });
    }

    window.addEventListener("mousemove", updateParallax);

    updateParallax({
      clientX: window.innerWidth,
      clientY: window.innerHeight
    });
  }
  else {
    gsap.set(".d04", { top: "55%" })
    gsap.set(".d03", { top: "75%", left: "35%" })
    gsap.set(".d01", { top: "65%" })
  }
  gsap.from(".block-title", {
    x: -200,
    autoAlpha: 0,
    duration: 0.6,
    ease: "power3.out",
    scrollTrigger: {
      start: "top top",
      end: "bottom top",
      toggleActions: "play reverse play reverse"
    }
  });
  gsap.utils.toArray(".gallery img").forEach(img => {
    gsap.from(img, {
      y: 50,
      autoAlpha: 0,
      duration: 0.4,
      ease: "power2.out",
      scrollTrigger: {
        trigger: img,
        start: "top 90%",
        end: "bottom 10%",
        toggleActions: "play reverse play reverse"
      }
    });
  });

});


