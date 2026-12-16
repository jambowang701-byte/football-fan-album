// Only bind fixed labels present on first load. Never translate user data or rendered HTML.
function setupLanguage(initial,key,scope,change){
  const select=document.querySelector('#language')
  let saved=''
  try{saved=localStorage.getItem(key)}catch{}
  const requested=languageOf(new URLSearchParams(location.search).get('lang'))
  let current=requested||languageOf(saved)||languageOf(initial)||languageOf(navigator.language)||'en'
  const bindings=[]
  const bind=(node,field)=>{
    const original=node[field], text=original?.trim()
    if(text&&Object.hasOwn(messages,text))bindings.push(()=>{node[field]=original.replace(text,()=>translate(current,text))})
  }
  for(const root of document.querySelectorAll(scope)){
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    while(walker.nextNode())bind(walker.currentNode,'nodeValue')
    for(const element of [root,...root.querySelectorAll('[placeholder],[aria-label]')]){
      for(const field of ['placeholder','aria-label'])if(element.hasAttribute(field))bind(element.getAttributeNode(field),'value')
    }
  }
  function apply(){
    document.documentElement.lang=current==='zh'?'zh-Hans':current
    select.value=current
    select.setAttribute('aria-label',translate(current,'语言'))
    for(const update of bindings)update()
  }
  apply()
  select.addEventListener('change',()=>{
    current=languageOf(select.value)||'en'
    try{localStorage.setItem(key,current)}catch{}
    if(requested)try{const url=new URL(location.href);url.searchParams.set('lang',current);history.replaceState(null,'',url)}catch{}
    apply()
    change(current)
  })
  return current
}
