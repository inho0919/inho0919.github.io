---
title: "상품이 100개면 사이트맵에도 100개가 들어갈까"
description: "쇼핑몰 관리자에서 상품을 내려받아 보니 100개인데 사이트맵에서 상품 주소를 세어 보니 92개다. 나머지 8개는 어디 갔을까?"
date: "2026-12-19 14:05:00 +0900"
section: tech-notes
topic: MarTech
subtopic: SEO
series_order: 6
diagram:
  src: /assets/images/seo/seo-06-product-sitemap.svg
  alt: "비공개 5개와 삭제한 상품 3개를 빼면 사이트맵에 담을 상품 주소는 92개다."
  notes:
    - label: "제외 대상"
      text: "비공개 상품과 삭제한 상품이 서로 겹치지 않는 예시다."
    - label: "확인 대상"
      text: "개수만 맞아도 같은 주소가 두 번 들어갔을 수 있다."
---

사이트맵은 검색엔진에 우리 사이트에 이런 페이지가 있다고 알려 주는 파일이다. Kapship에서 전에 만들었던 상품 피드와 비슷하게 생겼을 수도 있다. 근데 이번에 필요한 건 판매가나 재고 수량이 아니라 검색에 나오길 원하는 페이지의 주소다.

## 상품 목록과 대조해 보기

일단 관리자에서 내려받은 상품을 상태별로 나눠 봤다. 여기서는 상품 하나당 상세 페이지가 하나씩 있고, 삭제한 상품도 관리자가 이력을 볼 수 있다고 가정했다.

| 상품 상태 | 상품 수 | 사이트맵에 넣을 주소 수 |
| --- | ---: | ---: |
| 공개 | 92 | 92 |
| 출시 전 비공개 | 5 | 0 |
| 삭제 후 페이지 없음 | 3 | 0 |

계산해 보면 92개가 맞다. 그럼 여기서 점검을 마쳐도 될까?

{% include tech-diagram.html diagram=page.diagram %}

파란 줄노트 주소가 두 번 들어가고 검은 줄노트 주소가 빠졌어도 줄 수는 똑같다. 내가 확인하고 싶은 건 공개 상품 92개의 주소가 각각 한 번씩 들어갔는지다. 두 목록에서 주소별 중복 건수를 먼저 확인하고 한쪽에만 있는 주소를 찾아보면 된다.

## sitemap.xml을 열어 보면

파란 줄노트 한 건만 가지고 파일을 만들어 보자.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/products/blue-note</loc>
    <lastmod>2026-12-15</lastmod>
  </url>
</urlset>
```

`loc`에는 도메인까지 포함해서 상품 대표 주소를 적어 준다. `lastmod`는 해당 페이지에 중요한 변경이 있었던 날짜다.

15일에 노트 규격을 수정했고 19일에 사이트맵을 다시 만들었다. 상품 페이지에 바뀐 게 없으면 그대로 15일을 넣어 주면 된다. 매일 새벽마다 파일을 만든다고 해서 모든 상품에 오늘 날짜를 넣어 줄 필요는 없다. 실제 수정일을 알 수 없으면 이 항목을 빼도 된다.

구글 서치 콘솔에 파일을 제출하고 정상적으로 읽었다는 결과가 나오면 그다음엔 상품 주소를 골라 색인 여부를 확인해 보자. 여기까지 확인해야 파일에서 주소 하나가 빠진 건지, 주소는 전달됐는데 아직 색인이 안 된 건지 구분할 수 있다.

## 참고 문서

[구글 검색에서 사이트맵의 역할](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview?hl=ko)

[XML 사이트맵 작성 및 제출 방법](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap?hl=ko)
