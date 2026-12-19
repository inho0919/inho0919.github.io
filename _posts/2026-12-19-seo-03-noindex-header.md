---
title: "소스에 noindex가 없는데 색인이 안 된다"
description: "상품 상세 페이지 소스를 열어 놓고 아무리 찾아봐도 noindex가 없는데 구글에서는 이 설정 때문에 색인을 못 한다고 나온다."
date: "2026-12-19 14:08:00 +0900"
section: tech-notes
topic: MarTech
subtopic: SEO
series_order: 3
diagram:
  src: /assets/images/seo/seo-03-noindex-header.svg
  alt: "HTML에는 noindex가 없어도 응답 헤더에서 색인을 제한하는 예시다."
  notes:
    - label: "HTML"
      text: "페이지 소스에서 robots 메타 태그를 찾는다."
    - label: "응답 헤더"
      text: "개발자 도구에서 문서 요청을 열어 응답 헤더에 어떤 값이 붙었는지 본다."
---

크롬에서 `Ctrl + U`를 누르면 페이지 소스를 볼 수 있다. 보통은 이 상태에서 `Ctrl + F`를 눌러 `noindex`를 검색해 본다. 찾으려던 건 아래와 같은 태그다.

```html
<meta name="robots" content="noindex">
```

검색 로봇이 이 태그를 읽으면 해당 페이지를 검색 색인에서 제외하라는 의미다. 상품 등록 전에 확인하는 용도로 만든 페이지라면 의도대로 들어가 있을 수도 있다. 근데 지금 보고 있는 페이지는 판매를 시작한 Kapship의 파란 줄노트다.

## HTML 말고 어디에 또 들어가나

브라우저에서 상품을 클릭하면 서버에 상품 상세 페이지를 달라고 요청한다. 서버는 HTML을 보내 주면서 응답 상태나 어떤 형식의 데이터를 보내는지 등의 정보도 같이 전달한다. 이때 응답 헤더에 아래와 같이 설정할 수 있다.

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
X-Robots-Tag: noindex
```

`200 OK`라고 해서 안심했는데 그 아래에 찾던 값이 있다. HTML 안에 들어 있는 값이 아니니 페이지 소스에서 검색해도 나올 리가 없다.

{% include tech-diagram.html diagram=page.diagram %}

## 크롬에서 확인하는 방법

`F12`를 누르고 `Network` 탭을 연 다음 상품 페이지를 새로고침한다. 요청이 너무 많이 보이면 `Doc`으로 필터를 걸고 파란 줄노트의 상세 주소를 찾는다. 상품 이미지나 자바스크립트 파일을 클릭하면 그 파일에 대한 응답이 나온다.

해당 요청의 `Headers` 탭에서 `Response Headers`를 펼치고 `X-Robots-Tag`를 확인한다. 위 예시대로 나왔다면 사이트 담당자한테 상품 상세 페이지 응답에 해당 헤더를 추가하는 설정이 있는지 확인을 요청하면 된다.

## 태그를 하나 더 넣어 주면 되나

헤더에는 `noindex`가 있으니 HTML에 `index`를 넣어서 덮어쓰면 되지 않을까 싶을 수도 있다. 구글은 이렇게 지시가 충돌하면 더 제한적인 쪽을 적용한다. 이 경우엔 헤더 쪽을 수정해 줘야 한다.

수정한 다음에는 같은 상품을 다시 열어서 응답 헤더를 확인한다. 이때 `robots.txt`에서 해당 주소를 막아 버리면 검색 로봇도 수정한 응답을 읽어 갈 수 없으니 이 부분도 같이 확인하자.

## 참고 문서

[구글 검색에서 noindex로 색인 생성 차단하기](https://developers.google.com/search/docs/crawling-indexing/block-indexing?hl=ko)

[로봇 메타 태그와 X-Robots-Tag 응답 헤더](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag?hl=ko)
