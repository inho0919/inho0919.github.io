---
title: "TikTok Pixel"
description: "결제창을 한 번 닫고 다시 결제해 본다. TikTok에 장바구니와 구매가 각각 몇 건 찍혀야 할까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 11
diagram:
  src: /assets/images/trackers/tiktok-pixel.svg
  alt: "파란 줄노트를 한 번 담고 결제창을 닫은 시점에는 구매가 0건이다. 같은 장바구니에서 다시 시도해 결제를 마치면 구매가 1건이다."
  notes:
    - label: 첫 번째 시도
      text: 결제창을 닫아도 담아 둔 노트는 그대로 있다.
    - label: 두 번째 시도
      text: 노트를 다시 담지 않고 결제했다. 장바구니 추가와 구매가 각각 한 번씩 찍혀야 한다.
---

앞에서 [전환 스크립트](/notes/conversion-script/)를 설명할 때 카드 인증창을 닫았다가 다시 결제한 얘기를 했다. 그때 장바구니에 담아 둔 파란 줄노트는 어떻게 됐을까? 다시 담을 필요 없이 그대로 한 권이 남아 있었다.

결제 버튼은 두 번 눌렀고, 카드는 한 번 긁었다. 근데 TikTok에 구매가 두 건 찍혔다면 어디부터 봐야 할까?

## 장바구니에 담은 건 언제인가

**TikTok Pixel**은 사이트에서 일어난 일을 TikTok에 알려 주는 스크립트다. TikTok이 미리 이름을 정해 둔 행동을 표준 이벤트라고 한다. Kapship에서는 일단 세 가지만 써 보자.

| 이벤트 | 실행할 시점 | 이때는 보내지 않는다 |
|---|---|---|
| `ViewContent` | 노트 상세 정보가 화면에 뜸 | 목록에서 노트 썸네일만 보임 |
| `AddToCart` | 장바구니 추가 요청이 성공함 | 담기 버튼을 눌렀지만 품절로 실패함 |
| `Purchase` | 쇼핑몰에서 결제 성공을 확인함 | 카드 인증창만 열림 |

장바구니도 은근히 헷갈린다. **장바구니에 담는 것**과 **장바구니 페이지를 여는 것**은 다르다. 카드 가지러 갔다가 돌아와서 장바구니부터 다시 열었다고 노트가 두 권이 되진 않는다.

{% include tech-diagram.html diagram=page.diagram %}

## 주문 금액은 어디서 가져오나

Kapship의 주문번호는 `DEMO-ORDER-42`다. 상품 상세 화면에는 ‘12,000원’이라고 써 있다. 여기서 숫자만 뽑아 쓰면 어떨까?

`parseInt('12,000원', 10)`을 콘솔에서 실행해 보면 **12**가 나온다. 쉼표에서 숫자 읽기를 멈춘다. 게다가 결제 직전에 쿠폰을 썼다면 상세 화면의 가격부터 맞지 않을 수 있다. 그래서 구매 금액은 쇼핑몰이 결제 결과로 확정한 값을 쓴다.

아래는 주문에 한 종류의 상품만 들어 있는 경우다. `paid`는 Kapship에서 결제가 끝난 주문에 붙인 상태값이다. 브라우저 콘솔에서 실행해도 TikTok으로는 아무것도 전송하지 않는다.

```js
const order = {
  id: 'DEMO-ORDER-42',
  sku: 'NOTE-BLUE-01',
  quantity: 1,
  paidAmount: 12000,
  currency: 'KRW'
};

function makePurchase(order) {
  if (order.status !== 'paid') return null;
  if (!Number.isFinite(order.paidAmount)) {
    throw new TypeError('결제 금액은 숫자로 넣어 주세요.');
  }

  return {
    content_type: 'product',
    content_ids: [order.sku],
    quantity: order.quantity,
    value: order.paidAmount,
    currency: order.currency
  };
}

console.log(makePurchase({ ...order, status: 'pending' }));
console.log(makePurchase({ ...order, status: 'paid' }));
```

첫 번째 결과는 `null`이다. 두 번째 결과에서 `content_ids`에는 상품 코드 `NOTE-BLUE-01`이 들어간다. 주문번호를 여기에 넣으면 주문이 들어올 때마다 똑같은 노트의 상품 코드가 달라진다. 상품이 하나여도 필드 이름 끝에 `s`가 붙는다.

## 구매 이벤트 연결하기

TikTok 이벤트 관리자에서 웹용 픽셀을 만들고 발급받은 기본 코드를 측정할 페이지에 설치한다. 쇼핑몰 관리자에서 이미 연동했다면 연결된 픽셀 ID와 전송 중인 이벤트를 먼저 확인한다. 동영상 쇼핑 광고처럼 상품별 상세 정보인 `contents`가 필요한 경우에는 해당 광고 형식의 요구 항목도 함께 맞춘다.

아래는 기본 코드가 실행된 상태에서 **새로 결제가 확정됐을 때** 호출할 부분이다. 위의 테스트용 주문 대신 실제로 결제된 주문을 함수에 넘긴다.

```js
function onPaymentConfirmed(confirmedOrder) {
  const params = makePurchase(confirmedOrder);
  if (params) window.ttq.track('Purchase', params);
}
```

결제 완료 페이지를 열 때마다 이 함수를 호출하면 새로고침 때도 주문 상태가 `paid`라서 또 전송된다. 상태 확인만으로는 중복을 막을 수 없다. Kapship에서는 결제가 처음 확정됐을 때만 이 함수를 부르고, 주문 내역을 다시 조회할 때는 부르지 않는다.

예전에 설치한 코드를 보면 `CompletePayment`가 들어 있기도 하다. TikTok에서 이 이름을 `Purchase`로 변경했다. 기존 이름도 지원하므로 새 픽셀에는 `Purchase`를 쓰고, 기존 연동을 점검할 땐 두 이름을 모두 검색해 본다. 같은 주문에 두 개를 같이 넣을 필요는 없다.

## 결제창을 두 번 열어 보자

테스트용 픽셀의 **Test Events** 탭에서 테스트 사이트 주소로 QR 코드를 만든다. TikTok 앱으로 코드를 스캔해 사이트를 열고 처음 얘기한 순서대로 움직여 보자. 아래는 같은 장바구니를 유지한 채 테스트할 때의 누적 건수다.

| 방금 한 일 | AddToCart | Purchase |
|---|---:|---:|
| 노트 한 권 담기 | 1 | 0 |
| 카드 인증창 닫기 | 1 | 0 |
| 장바구니 다시 열기 | 1 | 0 |
| 결제 성공 | 1 | 1 |
| 주문 완료 페이지 새로고침 | 1 | 1 |

구매가 두 건이라도 첫 번째 구매가 **언제** 찍혔는지에 따라 확인할 곳이 다르다. 결제창을 열자마자 찍혔다면 버튼에 걸린 실행 조건부터 본다. 결제 성공 직후에만 두 건이 나란히 찍혔다면 쇼핑몰 자체 연동과 GTM이 같은 픽셀에 구매를 보내는지 확인한다.

마지막으로 구매 이벤트를 펼쳐 `value`가 `12000`이고 `currency`가 `KRW`인지 확인한다. 노트를 12원에 팔았어도 구매 건수만 보면 멀쩡하게 한 건이다.

## 참고 문서

- [TikTok Pixel 설치 및 확인](https://ads.tiktok.com/resources/help/article/get-started-pixel?lang=en)
- [표준 이벤트와 매개변수](https://ads.tiktok.com/resources/help/article/standard-events-parameters)
- [상품 ID와 금액 등 매개변수 설정](https://ads.tiktok.com/resources/help/article/about-parameters?lang=ko)
- [기존 표준 이벤트 이름 변경 안내](https://ads.tiktok.com/resources/help/article/how-to-adopt-tiktoks-updated-standard-events)
- [Test Events로 웹 이벤트 확인하기](https://ads.tiktok.com/resources/help/article/test-tiktok-pixel-events-video-walkthrough)
