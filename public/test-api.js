// Test script to debug API calls
console.log('Testing API connection...');

async function testAPI() {
    const urls = [
        'http://localhost:7892/api/orderbook/VND-USDT',
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:7892'}/api/orderbook/VND-USDT`
    ];
    
    for (const url of urls) {
        console.log('🔗 Testing URL:', url);
        try {
            const response = await fetch(url);
            console.log('📡 Status:', response.status);
            const data = await response.json();
            console.log('📊 Success:', data.success);
            console.log('🎯 Data length:', data.data?.bids?.length || 0, 'bids');
        } catch (error) {
            console.error('❌ Error:', error.message);
        }
    }
}

testAPI();