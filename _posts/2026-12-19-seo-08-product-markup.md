---
title: "상품 가격이 두 군데서 다르게 보인다"
description: "파란 줄노트 가격을 15,000원에서 12,000원으로 내렸다. 쇼핑몰에서 결제 직전까지 진행해 봐도 12,000원인데 페이지 소스에서 15000을 검색해 보니 아직 한 군데가 남아 있다."
date: "2026-12-19 14:03:00 +0900"
section: tech-notes
topic: MarTech
subtopic: SEO
series_order: 8
diagram:
  src: /assets/images/seo/seo-08-product-markup.svg
  alt: "화면에 표시한 판매가에 맞춰 구조화 데이터의 가격을 15000에서 12000으로 고친다."
  notes:
    - label: "화면 가격"
      text: "고객이 해당 상품을 구매할 때 보는 가격이다."
    - label: "구조화 데이터"
      text: "가격과 통화가 각각 어떤 값으로 들어갔는지 확인한다."
---

상품 상세 페이지 하단에 들어 있는 `application/ld+json`이라는 스크립트 안이다. 누가 이걸 보고 구매하는 것도 아닌데 굳이 여기에 상품 가격을 한 번 더 적어 놨을까?

## 화면에 보이는 가격이 여러 개라면

정상가 15,000원, 판매가 12,000원, 배송비 3,000원이 한 화면에 같이 나온다. 사람이야 정상가에 줄이 그어져 있고 판매가가 큼지막하게 적혀 있으니 얼마에 파는지 알 수 있다.

검색엔진도 어떤 숫자가 실제 판매 가격인지 알아보기 편하게 항목별로 값을 지정해 줄 수 있다. 이런 걸 구조화된 데이터라고 한다. 아래는 가격을 수정한 뒤의 예시다.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "파란 줄노트 A5",
  "image": "https://example.com/images/blue-note.jpg",
  "offers": {
    "@type": "Offer",
    "price": 12000,
    "priceCurrency": "KRW",
    "availability": "https://schema.org/InStock"
  }
}
</script>
```

`Product`는 상품이고 `offers` 안에 있는 `price`가 판매 가격이다. 여기서는 별도로 쿠폰을 받거나 로그인을 하지 않아도 누구나 12,000원에 구매할 수 있다고 가정했다.

{% include tech-diagram.html diagram=page.diagram %}

## 문법이 맞으면 가격도 맞을까

구글 리치 결과 테스트에서 코드 입력을 선택하고 위 예시를 붙여 넣어 보자. 감지된 상품을 펼쳐 가격과 통화를 확인한 다음 가격만 `15000`으로 바꿔서 다시 테스트해 본다.

숫자만 바꿨으니 두 경우 모두 가격 형식에는 문제가 없다. 코드만 가지고 검사하는데 지금 쇼핑몰에서 얼마에 판매하는지까지는 알 수 없을 거다.

그래서 이 작업을 맡았다면 처음에 15,000원이 어디서 들어왔는지부터 찾아볼 것 같다. 화면에는 판매가를 출력하면서 구조화된 데이터에는 정상가를 넣고 있다면 다음 상품을 할인할 때도 똑같은 일이 생긴다. 두 군데가 같은 판매가를 참조하도록 바꾸고 할인 상품과 일반 상품을 한 개씩 더 열어 보는 게 좋다.

## 참고 문서

[쇼핑몰 상품에 구조화된 판매자 등록정보 추가하기](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing?hl=ko)

[제품 스니펫에 사용하는 구조화된 데이터](https://developers.google.com/search/docs/appearance/structured-data/product-snippet?hl=ko)
