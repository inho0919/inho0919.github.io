---
title: "Meta Pixel"
description: "파란 줄노트는 한 권 팔렸는데 Meta Pixel Helper에 Purchase가 두 개 보인다. 같은 픽셀에서 두 번 보냈을까, 서로 다른 픽셀에서 한 번씩 받았을까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 7
diagram:
  src: /assets/images/trackers/meta-pixel.svg
  alt: "Kapship의 상점 픽셀 A와 기획전 픽셀 B가 모두 PageView를 받는다. 구매 이벤트 Purchase는 A로만 보낸다."
  notes:
    - label: PageView
      text: "두 픽셀이 모두 설치된 페이지에서 각각 한 번씩 받기로 했다."
    - label: Purchase
      text: "구매는 상점 픽셀 A로만 보낸다. B에 방문 기록이 있어도 구매는 없어야 한다."
---

광고주 사이트에서 스크립트를 점검할 때 크롬 확장 프로그램을 몇 가지 썼다. 페이스북 픽셀을 볼 때 쓰던 게 Pixel Helper다. 지금은 이름 앞에 Meta가 붙는다.

Kapship에서 파란 줄노트 한 권을 주문하고 Meta Pixel Helper를 열었다고 치자. `Purchase`가 두 개 보인다. ~~노트를 한 권 더 팔았나?~~

이럴 때는 이벤트 이름 바로 위에 있는 **픽셀 ID**부터 본다. 한 곳에 두 번 보낸 경우와 두 곳에 한 번씩 보낸 경우는 손봐야 할 코드가 다르다.

## 픽셀이 두 개면 무조건 중복일까?

픽셀 ID는 이벤트를 받을 대상을 구분하는 값이다. Kapship에서 상점 전체를 관리하는 픽셀 A와 기획전 방문을 측정하는 픽셀 B를 따로 운영한다고 해 보자. 이번 예제에서는 두 픽셀이 함께 설치된 페이지에서 방문 기록은 양쪽에 보내고, 구매 내역은 상점에만 보내기로 했다.

{% include tech-diagram.html diagram=page.diagram %}

기획전 픽셀이 주문 화면의 방문 정보까지 받을 필요가 없다면 그 화면에서는 아예 B를 초기화하지 않는 방법도 있다. 이번에는 **한 페이지에서 두 픽셀을 함께 써야 하는 경우**를 보자.

## 같은 페이지에서 받는 쪽을 골라 보내기

Meta 픽셀 기본 코드를 열어 보면 `fbq`라는 함수가 나온다. 이 함수에 `init`과 픽셀 ID를 넘겨서 사용할 픽셀을 등록하고, `track`으로 이벤트를 보낸다.

테스트 페이지에서 측정 동의에 따라 기본 코드를 불러온 뒤, 그 코드의 초기화와 페이지 조회 부분을 아래처럼 구성해 보자. 이미 들어 있는 `init`과 `PageView` 아래에 통째로 덧붙이면 같은 동작을 반복하게 된다.

```javascript
function initKapshipPixels(storeId, campaignId) {
  fbq('init', storeId);
  fbq('init', campaignId);
  fbq('track', 'PageView');
}
```

두 ID를 모두 등록한 다음 `track`을 한 번 호출했다. 이때 `PageView`는 A와 B 양쪽에 전달된다. 근데 주문 완료 시점에도 같은 방식으로 `fbq('track', 'Purchase', …)`를 호출하면 어떻게 될까? B까지 구매를 받을 수 있다.

여기서 사용하는 게 `trackSingle`이다. 이름 그대로 이벤트를 보낼 픽셀 한 개를 지정한다. 아래는 쇼핑몰 서버에서 결제가 새로 확정됐다는 응답을 받았을 때만 호출할 함수다.

```javascript
function reportStorePurchase(storeId, order, send) {
  send('trackSingle', storeId, 'Purchase', {
    value: order.goodsTotal,
    currency: 'KRW',
    content_type: 'product',
    content_ids: order.productIds
  });
}
```

실제 주문을 보내기 전에 어떤 값이 들어가는지 콘솔에서 확인해 보자. 예제에서는 픽셀 A를 `STORE_A`라고 부르고, 전송 함수 자리에 `console.log`를 넣었다. 아래 코드는 Meta에 요청을 보내지 않는다.

```javascript
const order = {
  number: 'DEMO-ORDER-42',
  goodsTotal: 12000,
  productIds: ['NOTE-BLUE-01']
};

reportStorePurchase('STORE_A', order, console.log);
```

출력 순서는 `trackSingle`, `STORE_A`, `Purchase`, 구매 정보다. `content_ids`에는 상품 코드 `NOTE-BLUE-01`이 들어간다. 상품 카탈로그와 연동한다면 카탈로그에 올린 상품 ID와 이 값이 일치하는지 확인한다. 주문이 바뀌어도 같은 노트를 샀다면 상품 코드는 같다.

테스트 사이트에서는 발급받은 두 픽셀 ID로 `initKapshipPixels(storeId, campaignId)`를 한 번 실행한다. 결제가 새로 확정될 때 `reportStorePurchase(storeId, order, fbq)`를 호출한다. 첫 번째 인자는 앞에서 상점용으로 초기화한 ID와 같아야 한다.

## Pixel Helper에서 두 ID를 각각 열어 보자

1. 먼저 상품 페이지에서 Pixel Helper를 열고 두 픽셀 ID를 실제로 설치하려던 ID와 대조한다. 각 ID 아래에 `PageView`가 있는지 확인한다.
2. 결제창을 열었다가 닫아 본다. 이때는 어느 쪽에도 `Purchase`가 없어야 한다.
3. 테스트 주문 한 건을 끝까지 결제한다. 완료 화면에서 상점 픽셀의 `Purchase`를 펼쳐 `value`가 12000, `currency`가 KRW인지 확인한다. 기획전 픽셀도 열어서 구매가 없는지 본다.
4. 영수증을 다시 열어 새 구매가 나가지 않는지 확인한다. 이벤트 관리자에 접근할 수 있다면 테스트 이벤트에서도 해당 픽셀에 들어온 브라우저 이벤트를 대조한다.

아래는 같은 주문 한 건을 놓고 비교한 예시다. 숫자는 구매 태그가 브라우저에서 실행된 횟수다.

| A 구매 | B 구매 | 어디부터 볼까? |
| ---: | ---: | --- |
| 1회 | 0회 | 의도한 결과다. 금액과 상품 코드를 확인한다. |
| 1회 | 1회 | 두 픽셀에 한꺼번에 보내는 `track` 호출이 있는지 찾는다. |
| 2회 | 0회 | 직접 설치한 코드와 쇼핑몰 플러그인, GTM이 각각 구매를 보내는지 본다. |
| 0회 | 1회 | `trackSingle`에 기획전 픽셀 ID가 들어갔는지 본다. |

여기서 `trackSingle`의 ‘Single’이 꽤 헷갈린다. **받는 픽셀을 하나로 지정하는 기능**이다. 같은 함수를 두 번 실행하면 상점 픽셀로도 구매를 두 번 보낼 수 있다.

그래서 점검 결과를 전달할 때도 “구매 두 건 찍힙니다”보다 “상점 픽셀 한 번, 기획전 픽셀 한 번입니다”라고 적어 두면 다음에 확인할 곳이 훨씬 분명해진다.

## 참고 문서

- [Meta 개발 문서 · 픽셀이 여러 개일 때 이벤트 전송 대상 지정](https://developers.facebook.com/docs/meta-pixel/advanced#multipixels)
- [Meta 개발 문서 · Meta Pixel Helper로 설치 점검](https://developers.facebook.com/docs/meta-pixel/support/pixel-helper)
- [Meta 개발 문서 · 전자상거래 픽셀 이벤트와 매개변수](https://developers.facebook.com/docs/facebook-business-extension/fbe/guides/pixel-events)
