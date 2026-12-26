const v = n => `var(--${n})`
export default { darkMode:'class', content:['./index.html','./src/**/*.{js,jsx}'], theme:{extend:{colors:{bg:v('bg'),surface:v('surface'),primary:v('primary'),ink:v('ink'),muted:v('muted'),line:v('line')}}} }
