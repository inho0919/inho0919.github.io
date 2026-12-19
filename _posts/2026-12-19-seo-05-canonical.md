---
title: "같은 상품에 주소가 세 개라면"
description: "마케터가 전달해 준 파란 줄노트 주소랑 내가 쇼핑몰에서 직접 들어가 본 주소가 다르다. 들어가 보면 상품은 똑같다."
date: "2026-12-19 14:06:00 +0900"
section: tech-notes
topic: MarTech
subtopic: SEO
series_order: 5
diagram:
  src: /assets/images/seo/seo-05-canonical.svg
  alt: "기본 주소와 유입 경로만 다른 두 주소에서 같은 상품 주소를 대표 주소로 지정한다."
  notes:
    - label: "주소 뒤의 값"
      text: "메인에서 들어갔는지 기획전에서 들어갔는지에 따라 달라진다."
    - label: "대표 주소"
      text: "검색엔진이 실제로 선택한 주소는 따로 확인한다."
---

Kapship에서 어느 위치에 있는 배너를 클릭했는지 구분하려고 상품 주소 뒤에 값을 하나씩 붙여 놨다고 하자. 도메인은 세 개 다 같아서 아래 표에서는 생략했다.

| 들어온 경로 | 상품 상세 페이지 주소 |
| --- | --- |
| 상품 목록 | `/products/blue-note` |
| 메인 배너 | `/products/blue-note?from=home` |
| 기획전 배너 | `/products/blue-note?from=event` |

개발자 입장에서는 `from` 값을 어디에 쓰는지 알고 있다. 근데 검색 로봇 입장에서는 주소 뒤에 붙은 값이 유입 경로인지 상품을 구분해 주는 값인지 주소만 보고 알기 어렵다.

## 셋 중 어떤 주소를 검색 결과에 보여 주고 싶나

마케터한테 물어봤더니 일반 검색을 통해 들어왔는데 기획전 배너를 클릭한 걸로 남으면 곤란하니 첫 번째 주소가 나왔으면 좋겠다고 한다.

이렇게 내용이 같은 여러 페이지 중에서 대표로 쓸 주소를 지정할 때 `canonical`을 사용한다. 위 세 페이지의 `<head>` 안에 아래 태그를 넣어 준다. 대표로 사용할 페이지에도 자기 주소를 넣어 둔다.

```html
<link rel="canonical" href="https://example.com/products/blue-note">
```

{% include tech-diagram.html diagram=page.diagram %}

기획전에서 상품을 클릭해 보면 주소창에는 여전히 `?from=event`가 붙어 있다. 정상이다. 이 태그를 넣어도 사용자를 다른 주소로 이동시키진 않는다.

## 물음표 뒤를 전부 잘라 버리면 편하지 않나

쇼핑몰에 따라서는 파란 줄노트 주소가 `/product?id=101`이고 검은 줄노트 주소가 `/product?id=102`일 수 있다. 여기서 물음표 뒤를 잘라 버리면 둘 다 `/product`가 된다. 심지어 상품번호 없이 들어가면 오류가 날 수도 있다.

그래서 주소 뒤에 붙어 있는 값을 하나씩 빼 보고 실제로 어떤 페이지가 나오는지 확인해 보는 게 좋다.

구글에서 내가 지정한 주소를 그대로 선택할지는 별개다. 상품 목록에 걸린 링크나 사이트맵에는 어떤 주소가 들어 있는지도 같이 확인한다. 이후 구글 서치 콘솔에서 URL 검사를 해 보면 내가 지정한 표준 URL과 구글이 선택한 표준 URL을 비교해 볼 수 있다.

## 참고 문서

[구글 검색에서 표준 URL을 선택하는 과정](https://developers.google.com/search/docs/crawling-indexing/canonicalization?hl=ko)

[중복 페이지에 대표 주소 지정하기](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls?hl=ko)
