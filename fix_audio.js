const fs = require('fs');
let code = fs.readFileSync('components/Floors3D.tsx', 'utf8');

const regex = /return \(\) => \{\s*if \(gain && ctx\) \{\s*gain\.gain\.linearRampToValueAtTime\(0, ctx\.currentTime \+ 1\);\s*setTimeout\(\(\) => \{\s*if \(osc\) osc\.stop\(\);\s*if \(ctx\) ctx\.close\(\);\s*\}, 1000\);\s*\}\s*\};\s*\}, \[\]\);/m;

if (code.match(regex)) {
  const replacement = `return () => {
      if (gain && ctx) {
        try {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        } catch(e) {}
        setTimeout(() => {
          try { if (osc) osc.stop(); } catch(e) {}
          try { if (ctx) ctx.close(); } catch(e) {}
        }, 1000);
      }
    };
  }, []);`;
  code = code.replace(regex, replacement);
  fs.writeFileSync('components/Floors3D.tsx', code);
  console.log("Fixed audio cleanup");
} else {
  console.log("Could not find regex for audio cleanup");
}
