const fetchOrders = async () => {
    // This function can be extended to fetch from a live API
    // For now, it fetches from a static JSON file.
    const response = await fetch('/orders.json');
    if (!response.ok) {
        throw new Error('Failed to fetch orders');
    }
    return response.json();
};

export const getOrders = async () => {
    return await fetchOrders();
};

export const fetchOrderVolume = async () => {
    const orders = await getOrders();
    const dailyVolume = {};

    orders.forEach(order => {
        const date = new Date(order.created_at).toLocaleDateString();
        dailyVolume[date] = (dailyVolume[date] || 0) + 1;
    });

    const labels = Object.keys(dailyVolume).sort();
    const data = labels.map(label => dailyVolume[label]);

    return {
        labels: labels,
        datasets: [{
            label: 'Order Volume',
            data: data,
            fill: false,
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.1
        }]
    };
};
