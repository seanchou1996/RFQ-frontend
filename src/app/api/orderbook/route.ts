
import { NextResponse } from 'next/server';

type Adv = {
  adv: {
    advNo: string;
    price: string;
    tradeType: 'BUY'|'SELL';
    minSingleTransAmount?: string;
    maxSingleTransAmount?: string;
    surplusAmount?: string;
    tradeMethods?: { payMethodName: string }[];
  };
  advertiser?: {
    nickName?: string;
    monthFinishRate?: string;
    monthOrderCount?: string;
  };
};

async function binanceP2P(tradeType: 'BUY'|'SELL', fiat='VND', crypto='USDT'): Promise<Adv[]> {
  const url = 'https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search';
  const payload = { page: 1, rows: 20, publisherType: null, asset: crypto, fiat, tradeType, merchantCheck: true };
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(payload), cache: 'no-store' });
  if (!r.ok) throw new Error(`binance ${r.status}`);
  const j = await r.json(); return j?.data || [];
}

export async function GET() {
  try {
    const [buys, sells] = await Promise.all([binanceP2P('BUY'), binanceP2P('SELL')]);
    const mapOffer = (x: Adv) => ({
      id: x.adv.advNo,
      exchangeId: 'binance',
      type: x.adv.tradeType,
      price: parseFloat(x.adv.price),
      availableAmount: parseFloat(x.adv.surplusAmount || '0'),
      minAmount: parseFloat(x.adv.minSingleTransAmount || '0'),
      maxAmount: parseFloat(x.adv.maxSingleTransAmount || '0'),
      merchantName: x.advertiser?.nickName,
      merchantRating: x.advertiser?.monthFinishRate ? parseFloat(x.advertiser.monthFinishRate) : undefined,
      paymentMethods: (x.adv.tradeMethods||[]).map(m=>m.payMethodName)
    });
    const bids = buys.map(mapOffer).sort((a,b)=> b.price - a.price);
    const asks = sells.map(mapOffer).sort((a,b)=> a.price - b.price);
    const bestBid = bids[0]; const bestAsk = asks[0];
    const spreadAbs = (bestAsk && bestBid) ? (bestAsk.price - bestBid.price) : 0;
    const spreadPct = (bestAsk && bestBid) ? (spreadAbs / bestAsk.price) : 0;
    const data = {
      timestamp: Date.now(),
      pair: 'VND/USDT',
      bids, asks,
      bestBid, bestAsk,
      spread: { absolute: spreadAbs, percentage: spreadPct },
      totalVolume: {
        bids: bids.reduce((s,x)=> s + (Number.isFinite(x.availableAmount)? x.availableAmount : 0), 0),
        asks: asks.reduce((s,x)=> s + (Number.isFinite(x.availableAmount)? x.availableAmount : 0), 0)
      }
    };
    return NextResponse.json({ success: true, data, timestamp: data.timestamp });
  } catch (e:any) {
    return NextResponse.json({ success: false, error: String(e) }, { status: 500 });
  }
}

