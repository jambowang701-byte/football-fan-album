// Fictional fixtures only. Locale changes never rename a supporter’s own data.
const base=require('../references/example.json')
function sample(language){
  const copy=structuredClone(base)
  copy.language=language
  copy.fictional=true
  if(language==='zh')return copy
  const label={
    en:['Harbour FC','Harbour Bay','Pier Park','City Rovers','Beacon FC','Coast Cup','Port League','Sail Park','The man in front of us held his scarf upside down after the goal. We sang the whole song laughing.','My first time in the away end. He ran to the corner flag and pointed right at us.'],
    es:['Bahía FC','Puerto Azul','Estadio del Puerto','Atlético Sierra','Faro FC','Copa del Mar','Liga del Puerto','Estadio de la Vela','Con el gol, el señor de delante levantó la bufanda al revés. Cantamos entre risas hasta el final.','Mi primera vez en la grada visitante. Corrió al banderín y señaló justo hacia nosotros.'],
    pl:['Bursztyn Gdańsk','Gdańsk','Stadion nad Zatoką','Sokół Brzeg','Latarnia FC','Puchar Wybrzeża','Liga Portowa','Stadion pod Żaglami','Po golu pan z przodu podniósł szalik do góry nogami. Śmialiśmy się przez całą przyśpiewkę.','Mój pierwszy wyjazd. Podbiegł do chorągiewki i wskazał nasz sektor.']
  }[language]
  const [team,city,stadium,rivals,host,cup,league,venue,first,second]=label
  const names={
    en:['Oliver Reed','Luca Hill','Noah Wells','Bruno Ríos','Theo King'],
    es:['Diego Ríos','Leo Martín','Iván Peña','Hugo Vidal','Raúl Gil'],
    pl:['Łukasz Wiśniewski','Mikołaj Król','Paweł Żak','Kamil Wójcik','Michał Źrebiec']
  }[language]
  Object.assign(copy,{team,city,stadium,code:{en:'HFC',es:'BFC',pl:'BGD'}[language]})
  if(language==='pl')copy.colors=['#135136','#C94532','#FFCB62']
  const [home,away]=copy.matches
  Object.assign(home,{home:team,away:rivals,competition:cup,venue:stadium})
  Object.assign(away,{home:host,away:team,competition:league,venue})
  for(const [i,p] of [...home.players,...away.players].entries()){
    const n=[0,1,2,3,0,1,4][i]
    p.name=names[n];p.id='player-'+n;p.alias=p.name.split(' ').pop().toUpperCase()
  }
  home.players[0].memory=first
  away.players[0].memory=second
  return copy
}
module.exports={sample}
