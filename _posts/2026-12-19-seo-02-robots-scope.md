---
title: "robots.txt는 어느 주소에서 확인할까"
description: "쇼핑몰 메인은 검색 로봇이 들어갈 수 있는데 상품 상세 페이지는 하나도 못 들어가게 설정되어 있다면 어디부터 확인해야 할까?"
date: "2026-12-19 14:09:00 +0900"
section: tech-notes
topic: MarTech
subtopic: SEO
series_order: 2
diagram:
  src: /assets/images/seo/seo-02-robots-scope.svg
  alt: "상품 전체를 막는 경로와 미리보기만 막는 경로를 비교했다."
  notes:
    - label: "상품 상세"
      text: "파란 줄노트의 상세 주소도 /products/로 시작한다."
    - label: "미리보기"
      text: "특정 폴더만 제외하려면 그 폴더까지 경로를 적는다."
---

크롬 주소창에 쇼핑몰 주소를 입력하고 맨 뒤에 `/robots.txt`를 붙여 보자. Kapship에서 파란 줄노트를 판매하는 주소가 아래와 같다고 하자.

| 구분 | 주소 |
| --- | --- |
| 상품 상세 | `https://example.com/products/blue-note` |
| 로봇 설정 | `https://example.com/robots.txt` |

상품 주소 뒤에 그대로 이어 붙이면 `/products/blue-note/robots.txt`가 된다. 위에서 말한 쇼핑몰 주소는 도메인까지만 얘기한 거다.

## 상품 상세 페이지만 안 되는 이유

`robots.txt`는 검색 로봇한테 어떤 주소를 수집해도 되는지 알려 주는 파일이다. 파일을 열어 봤더니 아래 두 줄이 전부다.

```text
User-agent: *
Disallow: /products/
```

`User-agent`는 이 설정을 적용할 로봇을 지정하는 부분이다. 여기서는 별도로 지정한 로봇이 없으니 공통 규칙을 적용하는 구글 검색 로봇 기준으로 보자.

`Disallow`는 수집을 허용하지 않을 경로다. 여기서 `/products/`는 해당 주소 하나만을 얘기하는 게 아니다. 뒤에 상품명이 붙은 주소도 같이 걸린다. 메인 페이지인 `/`는 이 조건에 해당하지 않는다.

{% include tech-diagram.html diagram=page.diagram %}

## 원래 막으려고 했던 페이지는 어디였나

광고주 쪽에 물어보니 상품 등록 전에 미리보기 페이지를 수집하지 못하게 해 둔 거라고 한다. 미리보기 주소가 `/products/preview/blue-note`라면 아래와 같이 범위를 좁혀 볼 수 있다.

```text
User-agent: *
Disallow: /products/preview/
```

이제 `/products/blue-note`는 위 규칙에 걸리지 않고 미리보기 주소만 걸린다. 수정하고 나면 두 주소를 같이 넣어 봐야 원래 막아 놓은 쪽까지 풀어 버리진 않았는지 알 수 있다.

한 가지 더 확인할 게 있다. PC에서는 `example.com`을 쓰고 모바일에서는 `m.example.com`을 쓴다면 두 주소의 `robots.txt`를 각각 봐야 한다.

참고로 미리보기 주소를 아는 사람이 브라우저에 직접 입력하면 어떻게 될까? 위 파일만 갖고는 접속을 막을 수 없다. 출시 전에 외부로 공개되면 안 되는 상품이라면 서버에서 접근 권한을 확인해야 한다.

## 참고 문서

[구글 검색 로봇과 robots.txt의 역할](https://developers.google.com/search/docs/crawling-indexing/robots/intro?hl=ko)

[구글이 robots.txt 규칙을 해석하는 방법](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt?hl=ko)
