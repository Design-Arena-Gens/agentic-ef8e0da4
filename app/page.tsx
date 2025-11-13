'use client';

import { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, LineData } from 'lightweight-charts';

interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export default function Home() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSD');
  const [selectedInterval, setSelectedInterval] = useState('1D');
  const [showVolume, setShowVolume] = useState(true);

  const symbols = ['BTCUSD', 'ETHUSD', 'AAPL', 'GOOGL', 'TSLA'];
  const intervals = ['1m', '5m', '15m', '1H', '4H', '1D', '1W'];

  const generateOHLCData = (days: number, basePrice: number): CandleData[] => {
    const data: CandleData[] = [];
    const now = Math.floor(Date.now() / 1000);
    const secondsPerDay = 86400;

    let currentPrice = basePrice;

    for (let i = days; i >= 0; i--) {
      const time = now - (i * secondsPerDay);
      const volatility = basePrice * 0.02;

      const open = currentPrice;
      const change = (Math.random() - 0.5) * volatility;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;

      data.push({
        time,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
      });

      currentPrice = close;
    }

    return data;
  };

  const generateVolumeData = (candleData: CandleData[]) => {
    return candleData.map(candle => ({
      time: candle.time as any,
      value: Math.random() * 1000000 + 500000,
      color: candle.close >= candle.open ? 'rgba(38, 166, 154, 0.5)' : 'rgba(239, 83, 80, 0.5)',
    }));
  };

  const getBasePrice = (symbol: string): number => {
    const prices: { [key: string]: number } = {
      'BTCUSD': 45000,
      'ETHUSD': 2800,
      'AAPL': 180,
      'GOOGL': 140,
      'TSLA': 240,
    };
    return prices[symbol] || 100;
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#131722' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 600,
      rightPriceScale: {
        borderColor: '#2B2B43',
      },
      timeScale: {
        borderColor: '#2B2B43',
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 1,
      },
    });

    chartRef.current = chart;

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    candlestickSeriesRef.current = candlestickSeries;

    const volumeSeries = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    });

    volumeSeriesRef.current = volumeSeries;

    chart.priceScale('').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, []);

  useEffect(() => {
    if (!candlestickSeriesRef.current || !volumeSeriesRef.current) return;

    const basePrice = getBasePrice(selectedSymbol);
    const candleData = generateOHLCData(200, basePrice);
    const volumeData = generateVolumeData(candleData);

    candlestickSeriesRef.current.setData(candleData as any);

    if (showVolume) {
      volumeSeriesRef.current.setData(volumeData);
    } else {
      volumeSeriesRef.current.setData([]);
    }

    chartRef.current?.timeScale().fitContent();
  }, [selectedSymbol, selectedInterval, showVolume]);

  return (
    <div className="min-h-screen bg-[#131722] text-white">
      {/* Header */}
      <header className="border-b border-[#2B2B43] bg-[#1E222D] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold text-white">TradingView Clone</h1>

            {/* Symbol Selector */}
            <div className="flex items-center gap-2">
              {symbols.map((symbol) => (
                <button
                  key={symbol}
                  onClick={() => setSelectedSymbol(symbol)}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    selectedSymbol === symbol
                      ? 'bg-[#2962FF] text-white'
                      : 'bg-[#2A2E39] text-[#d1d4dc] hover:bg-[#363A45]'
                  }`}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-sm text-[#787B86]">
              Powered by Lightweight Charts
            </div>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="border-b border-[#2B2B43] bg-[#1E222D] px-4 py-2">
        <div className="flex items-center gap-6">
          {/* Time Intervals */}
          <div className="flex items-center gap-1">
            {intervals.map((interval) => (
              <button
                key={interval}
                onClick={() => setSelectedInterval(interval)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  selectedInterval === interval
                    ? 'bg-[#2962FF] text-white'
                    : 'text-[#d1d4dc] hover:bg-[#2A2E39]'
                }`}
              >
                {interval}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-[#2B2B43]"></div>

          {/* Indicators */}
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              showVolume
                ? 'bg-[#2962FF] text-white'
                : 'text-[#d1d4dc] hover:bg-[#2A2E39]'
            }`}
          >
            Volume
          </button>

          <button className="px-3 py-1 rounded text-xs font-medium text-[#d1d4dc] hover:bg-[#2A2E39] transition-colors">
            + Indicators
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div className="p-4">
        <div ref={chartContainerRef} className="rounded-lg overflow-hidden shadow-2xl border border-[#2B2B43]" />
      </div>

      {/* Info Panel */}
      <div className="px-4 pb-4">
        <div className="bg-[#1E222D] rounded-lg p-4 border border-[#2B2B43]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-[#787B86] mb-1">Symbol</div>
              <div className="text-sm font-semibold">{selectedSymbol}</div>
            </div>
            <div>
              <div className="text-xs text-[#787B86] mb-1">Interval</div>
              <div className="text-sm font-semibold">{selectedInterval}</div>
            </div>
            <div>
              <div className="text-xs text-[#787B86] mb-1">Chart Type</div>
              <div className="text-sm font-semibold">Candlestick</div>
            </div>
            <div>
              <div className="text-xs text-[#787B86] mb-1">Indicators</div>
              <div className="text-sm font-semibold">{showVolume ? 'Volume' : 'None'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
