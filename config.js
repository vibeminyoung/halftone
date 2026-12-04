// 사진 보관 설정. url이나 key가 비어 있으면 보관하지 않고, 화면 문구도 그대로예요.
window.HALFTONE_KEEP = {
  url: '',                     // Supabase 프로젝트 주소. 예: https://abcdefgh.supabase.co
  key: '',                     // Supabase의 Publishable key(sb_publishable_...) 또는 anon key
  bucket: 'halftone-uploads',  // 사진을 넣을 비공개 저장 공간 이름
  notice: ''                   // 덧붙일 안내 문구(선택). 쓰면 화면 맨 아래 문구 끝에 붙어요
};
