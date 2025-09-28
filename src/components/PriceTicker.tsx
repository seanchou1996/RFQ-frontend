export default function PriceTicker(props: { 
  pair: string, 
  orderBook: any, 
  connectionStatus: string, 
  lastUpdate: number 
}) {
  const { pair, orderBook, connectionStatus, lastUpdate } = props;
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
      <h2 className="text-lg font-bold text-white">{pair} Market</h2>
      <p className="text-sm text-gray-400">Status: {connectionStatus}</p>
      <p className="text-sm text-gray-400">Last update: {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : '--'}</p>
      <p className="text-sm text-gray-400">Best Bid: {orderBook?.bestBid?.price || '--'}</p>
      <p className="text-sm text-gray-400">Best Ask: {orderBook?.bestAsk?.price || '--'}</p>
    </div>
  );
}
