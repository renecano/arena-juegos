export const CATEGORIAS = {
  ia: ['Inteligencia artificial', '#22d3ee'], finanzas: ['Finanzas y economía', '#34d17b'], tecnologia: ['Tecnología', '#5b8cff'], literatura: ['Literatura y libros', '#f29a4a'],
  historia: ['Historia', '#d9a441'], geografia: ['Geografía', '#3fbf8f'], ciencia: ['Ciencia', '#a78bfa'], naturaleza: ['Naturaleza', '#7fc241'],
  arte: ['Arte y arquitectura', '#ff6fae'], mitologia: ['Mitología', '#c084fc'], sociedad: ['Filosofía y sociedad', '#94a3ff'], gastronomia: ['Gastronomía', '#ff8155'],
  deportes: ['Deportes', '#ffcf3f'], cultura_pop: ['Música, cine y juegos', '#ff5b74'],
} as const
export type CatId = keyof typeof CATEGORIAS
