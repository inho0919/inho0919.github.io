---
title: "Kakao Pixel"
description: "카카오 픽셀 구매 예제의 첫 줄에 방문 이벤트가 들어 있다. 사이트에 이미 설치한 공통 코드와 겹치지 않는지 확인해 보자."
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 10
diagram:
  src: /assets/images/trackers/kakao-pixel.svg
  alt: "파란 줄노트 상세 페이지에서 방문 1회, 결제가 끝난 직후의 완료 페이지에서 방문 1회와 구매 1회가 발생한다."
  notes:
    - label: 상품 상세 화면
      text: 공통 코드가 방문을 기록한다. 그림에서는 상품 조회 등 다른 이벤트는 생략했다.
    - label: 결제 완료 화면
      text: 공통 코드가 방문을 기록하고, 새로 결제된 주문에 한해 구매 코드가 한 번 더 실행된다.
---

카카오 픽셀 설치 가이드에서 구매 예제를 찾아보면 `purchase()` 바로 위에 `pageView()`가 있다. 방문 이벤트는 앞에서 공통 헤더에 넣었는데, 구매 페이지에도 또 넣어야 할까?

일단 주문 완료 페이지가 어떤 헤더를 읽어 오는지부터 보자. [공통 스크립트 편]({{ '/notes/common-script/' | relative_url }})에서 얘기했던 그 헤더다.

## 복사해 온 코드가 한 줄 겹친다

카카오 픽셀은 사이트에서 일어난 방문, 회원가입, 장바구니 담기, 구매 등의 행동을 카카오에 전달한다. 어느 픽셀에 보낼지는 **Track ID**로 구분한다. 같은 사이트에 여러 픽셀이 있다면 점검할 ID를 먼저 정해 두자.

가상의 쇼핑몰 Kapship은 공통 헤더에서 카카오 픽셀 라이브러리 `kp.js`를 불러오고, 페이지마다 `kakaoPixel(trackId).pageView()`를 한 번씩 호출한다. 주문 완료 페이지도 같은 헤더를 쓴다.

이 상태에서 구매 예제 전체를 붙여 넣으면 공통 헤더에서 방문 한 번, 구매 코드에서 또 방문 한 번, 그다음에 구매 한 번이 호출될 수 있다. ~~시키는 대로 복사했을 뿐인데.~~

{% include tech-diagram.html diagram=page.diagram %}

이 경우에는 공통 헤더에 방문 코드를 두고 주문 완료 쪽에 구매 호출만 추가하면 된다. 반대로 주문 완료 화면이 별도 레이아웃을 쓴다면 그쪽에서도 라이브러리가 준비되고 방문이 한 번 기록되는지 확인한다.

GTM으로 관리한다면 **모든 페이지**에서 실행하는 태그와 **주문 완료** 조건에서 실행하는 태그를 함께 열어 본다. 두 태그 안에서 같은 Track ID의 `pageView()`가 각각 실행되는지 확인하면 된다.

## 구매 한 건을 픽셀에 담아 보자

주문번호 `DEMO-ORDER-42`의 영수증을 펼쳐 보자. 파란 줄노트 한 권, 단가 12,000원, 총 결제액 12,000원이다. 할인과 배송비는 없다.

아래 예제는 주문 내역을 카카오에 보낼 형태로 바꾸는 부분이다. 픽셀 라이브러리 없이 브라우저 콘솔에서 실행할 수 있다.

```js
const order = {
  id: "DEMO-ORDER-42",
  amount: 12000,
  lines: [
    { sku: "NOTE-BLUE-01", name: "파란 줄노트", count: 1, unitPrice: 12000 }
  ]
};

function toKakaoPurchase(order) {
  const count = order.lines.reduce((sum, line) => sum + line.count, 0);
  return {
    total_quantity: String(count),
    total_price: String(order.amount),
    currency: "KRW",
    products: order.lines.map(line => ({
      id: line.sku,
      name: line.name,
      quantity: String(line.count),
      price: String(line.unitPrice)
    }))
  };
}

console.log(toKakaoPurchase(order));
```

주문번호는 영수증을 대조할 때 쓰고, `products`의 `id`에는 상품번호를 넣었다. 실제 연동에서는 공통 코드가 픽셀을 준비한 뒤 새 주문의 결제가 확정되는 시점에 `kakaoPixel(trackId).purchase(toKakaoPurchase(order))`를 한 번 호출한다. `trackId`는 해당 쇼핑몰에 발급된 픽셀 ID다.

### 같은 노트를 두 권 사면?

노트 두 권을 한꺼번에 결제하면 주문 내역에 파란 줄노트가 두 줄로 찍힐까? Kapship에서는 한 줄에 수량만 2로 표시된다. 그러니 상품 목록의 길이인 `products.length`를 총수량으로 쓰면 한 권이 사라진다.

| 항목 | 한 권 주문 | 두 권 주문 |
| --- | ---: | ---: |
| 상품 종류 수 | 1 | 1 |
| 총수량 `total_quantity` | 1 | 2 |
| 노트 단가 `products[0].price` | 12,000원 | 12,000원 |
| 총액 `total_price` | 12,000원 | 24,000원 |

[네이버 trans 편]({{ '/notes/naver-trans/' | relative_url }})에서 두 권을 주문할 때 `payAmount`에 넣은 금액은 24,000원이었다. 여기서 카카오의 `price`에 그 값을 그대로 넣으면 두 권짜리 주문의 단가가 24,000원이 된다. 매체별로 같은 영수증을 놓고 비교해 보면 이런 차이가 잘 보인다.

## 카카오 픽셀 헬퍼로 확인하기

크롬에서 카카오 픽셀 헬퍼를 열고 테스트할 Track ID를 찾는다. 이벤트를 펼치면 호출한 페이지 주소와 전송 시간, 픽셀 코드 등을 볼 수 있다. 아래 표는 **해당 화면에 새로 들어왔을 때** 예상하는 호출 횟수다. 주문 완료 화면을 다시 열어도 새 구매가 발생하지 않도록 구현했다고 가정한다.

| 테스트한 행동 | 방문 | 구매 |
| --- | ---: | ---: |
| 노트 상세 페이지 열기 | 1회 | 0회 |
| 결제를 취소하고 쇼핑몰의 취소 안내 페이지 열기 | 1회 | 0회 |
| 한 권 결제 후 처음으로 완료 페이지 열기 | 1회 | 1회 |
| 같은 주문의 완료 페이지 새로고침 | 1회 | 0회 |

방문만 두 번 찍힌다면 헤더와 구매 예제에서 겹친 줄을 찾는다. 구매가 두 번 찍힌다면 사이트 소스와 GTM 양쪽에서 구매를 보내는지, 새로고침할 때 같은 주문을 다시 보내는지 나눠서 살핀다.

마지막으로 구매 이벤트를 펼쳐 상품번호가 `NOTE-BLUE-01`인지, 총액이 `12000`인지, 통화가 `KRW`인지 확인한다. 구매가 한 번 찍혔다고 끝내면 금액이 잘못 들어가도 놓치기 쉽다.

## 참고 자료

- [카카오 픽셀 가이드 — 방문 이벤트 전송](https://kakaoad.github.io/kakao-pixel/send-page-view-event.html)
- [카카오 픽셀 가이드 — 구매 이벤트와 상품 정보](https://kakaoad.github.io/kakao-pixel/send-purchase-event.html)
- [카카오비즈니스 가이드 — 카카오 픽셀 헬퍼](https://kakaobusiness.gitbook.io/main/tool/pixel-sdk/pixel-helper)
