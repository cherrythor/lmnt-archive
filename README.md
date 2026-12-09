# LMNT Archive

엘레멘트컴퍼니의 수상·언론 기사·강연·칼럼·저서 기록을 모아 보는 내부용 사이트입니다.
GitHub Pages로 공개되지만 검색엔진에는 노출되지 않게 막아 두었습니다 (`robots.txt`, `noindex`).

## 구조

- `index.html` — 메인: 인트로(유형별 일곱 개의 방), Awards Hall, By award, Get the highlights, Catalogue
- `awards.html` — Awards 방: 프로젝트별 · 어워드별 · 연도별 보기
- `data/records.json` — 기록 원본. Claude Sheets "소장품 목록"에서 옮겨 온 값
- `assets/js/config.js` — 시트에 없는 사이트용 정보: 이미지, 어워드 색·아이콘, 하이라이트 제목
- `assets/css/site.css` — apple.com 톤. 블랙·화이트·민트(#E8FFE0), 링크는 오렌지(#F26B1D)

## 기록 추가하는 법

1. 시트 "소장품 목록"에 먼저 추가합니다.
2. 같은 내용을 `data/records.json`의 `records`에 한 줄로 넣고 `updated` 날짜를 바꿉니다.
3. 이미지가 있으면 `assets/img/…`에 넣고 `config.js`의 `images`에 소장번호로 연결합니다.
4. 메인 하이라이트에 올리려면 `config.js`의 `highlights`에 짧은 제목을 적습니다.
   이미지가 있는 기록 중 가장 최근 것부터 세 개가 보입니다.

빌드 과정은 없습니다. 파일을 올리면 바로 반영됩니다.
