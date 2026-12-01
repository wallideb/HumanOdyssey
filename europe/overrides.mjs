// Corrections de géométrie par instantané.
// 1920, 1930 : historical-basemaps laisse l'Irlande entière au Royaume-Uni ; l'État libre d'Irlande (déc. 1922) est tracé d'après les frontières actuelles (Natural Earth).
export const BASE={};
const IRL=['Ireland',{from:'eu_countries',prop:'name',name:'Ireland'}];
// 1920 : l'« Arménie » du fond englobe l'est de l'Anatolie (frontières revendiquées en 1920) ; seule la partie correspondant à l'Arménie actuelle devient soviétique, le reste revient à la Turquie (traités d'Alexandropol 1920 et de Kars 1921).
const ARM=[['~Anatolie orientale',{from:'s1920',name:'Armenia'}],['Armenia',{from:'eu_countries',prop:'name',name:'Armenia'}]];
export const OVR={1920:[IRL,...ARM],1930:[IRL]};
