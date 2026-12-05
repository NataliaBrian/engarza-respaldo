/* Engarza · lista de juegos del mapa
   Cada juego tiene su botón en un barrio del mapa (data-juego="id" en mapa/index.html).
   estado: "prueba" = solo se abre en las direcciones de prueba (protegidas);
           "publicado" = para todo el mundo; si no está en la lista, sale «Próximamente». */
self.JUEGOS = [
  { id: "escalera", nombre: "La escalera de Tito", barrio: "casco", url: "juegos/escalera/", estado: "publicado" },
  { id: "cadena",   nombre: "Cadena",              barrio: "casco", url: "juegos/cadena/",   estado: "publicado" },
  { id: "numeros",  nombre: "Engarza de números",  barrio: "mercado", url: "juegos/numeros/", estado: "publicado" },
  { id: "cuentas",  nombre: "Las cuentas de Tito", barrio: "mercado", url: "juegos/cuentas/", estado: "publicado" },
  { id: "fichas",   nombre: "Fichas de la estación", barrio: "estacion", url: "juegos/fichas/", estado: "publicado" },
  { id: "caso",     nombre: "El caso completo",    barrio: "plaza",   url: "juegos/caso/",   estado: "publicado" },
  /* El gimnasio va fuera de los barrios: es la pastilla de arriba del mapa */
  { id: "gimnasio", nombre: "Gimnasio de Tito",  barrio: "",      url: "juegos/gimnasio/", estado: "publicado" }
];
