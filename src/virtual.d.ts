/** 묶음 이름 → 주소 (vite.config.ts가 만든다. 개발 서버에서는 비어 있다) */
declare module 'virtual:packs' {
  const packs: Record<string, string>;
  export default packs;
}
