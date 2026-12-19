---
title: "리머지에서 하루 치만 받는데 종료일은 왜 다음 날일까"
description: "리머지에서 12월 8일 하루 치만 받아 달라고 했다. 시작일을 8일로 넣었으면 종료일에는 며칠을 넣어야 할까?"
date: "2026-12-19 19:02:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Scheduler
series_order: 17
diagram:
  src: /assets/images/scheduler/scheduler-17-remerge-daily-window.svg
  alt: "9일 실적이 빠졌다면 11일에 다시 실행하더라도 시작일은 9일, 종료일은 10일로 정한다."
  notes:
    - label: "시작일"
      text: "다시 받을 실적의 기준일을 넣는다."
    - label: "종료일"
      text: "같은 시간대에서 그다음 날 자정이 되는 시점이다."
---

마케터한테 8일부터 10일까지의 실적을 엑셀로 달라는 요청이 오면 당연히 사흘 치다. 근데 이 날짜 두 개를 그대로 프로그램에 넣어도 사흘 치가 나오는지는 매체마다 확인해 봐야 한다.

## 8일 하루 치를 받으려면

리머지(Remerge) 보고서 API에서 날짜만 넘기면 시작일하고 종료일 모두 해당 날짜의 0시를 기준으로 한다. 8일 0시부터 9일 0시가 되기 직전까지가 필요한 거니까 `start_date`는 8일이고 `end_date`는 9일이다.

가상의 문구점 Kapship에서 매일 아침 전날 실적을 받아 놓는다고 하자. 아래 예시는 보고서 기준을 한국 시간으로 정했고, API의 기본 시간대가 UTC라서 `timezone`에도 `Asia/Seoul`을 지정했다.

| 작업하는 날 | 가져올 실적 | 시작일 | 종료일 |
| --- | --- | --- | --- |
| 12월 9일 | 8일 | 8일 | 9일 |
| 12월 10일 | 9일 | 9일 | 10일 |
| 12월 11일 | 10일 | 10일 | 11일 |

{% include tech-diagram.html diagram=page.diagram %}

## 9일자만 빠졌으면

11일에 확인해 보니 8일하고 10일 자료는 있는데 9일자 수집만 실패했다. 여기서 평소에 돌리던 프로그램을 그냥 한 번 더 실행하면 10일 걸 또 받아 오게 된다.

이럴 때는 날짜를 구하는 부분하고 보고서를 받는 부분을 분리해 두면 편하다. 일단 호출은 빼고 재수집할 날짜를 넣어 보자.

```python
from datetime import date, timedelta

def report_dates(day):
    return day.isoformat(), (day + timedelta(days=1)).isoformat()

print(report_dates(date(2026, 12, 9)))
print(report_dates(date(2026, 12, 31)))
```

첫 번째는 12월 9일과 10일이다. 두 번째는 12월 31일과 이듬해 1월 1일이다. 날짜 뒤의 숫자만 하나씩 올렸으면 12월 32일을 요청할 뻔했다.

## 세 날짜를 한꺼번에 다시 받아야 한다면

리머지 가이드에서는 하루 단위로 수집하길 권장한다. 같은 사용자로 이전 조회가 끝나기 전에 다음 요청을 보내면 422 응답이 올 수도 있다. 날짜 형식이 맞지 않을 때도 같은 상태 코드가 올 수 있으니 오류 내용까지 봐야 한다.

이 예시에서는 날짜를 하나씩 순서대로 넣고, 정상 응답을 받아서 저장까지 마친 날에만 완료 표시를 한다. 나중에 다시 돌릴 일이 생기면 11일에 실행했다는 기록보다 며칠 치를 어디까지 받았는지가 더 중요하다.

## 참고 문서

[리머지 보고서 API 날짜 조건과 오류 응답](https://help.remerge.io/hc/en-us/articles/115003440434-Remerge-Reporting-API)

[리머지 보고서 화면의 조회 기간과 시간대 설정](https://help.remerge.io/hc/en-us/articles/360012769299-Demonstration-Features)
