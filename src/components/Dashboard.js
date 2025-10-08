import React, { Component } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { fetchAnomalies } from '../services/AnomalyService';
import { fetchOrderVolume } from '../services/OrderService';
import '../App.css';

Chart.register(...registerables);

class Dashboard extends Component {
    constructor(props) {
        super(props);
        this.state = {
            anomalies: [],
            orderVolume: null,
        };
    }

    componentDidMount() {
        fetchAnomalies().then(anomalies => this.setState({ anomalies }));
        fetchOrderVolume().then(orderVolume => this.setState({ orderVolume }));
    }

    render() {
        const { anomalies, orderVolume } = this.state;

        return (
            <div className="App">
                <header className="App-header">
                    <h1>Order Anomaly Dashboard</h1>
                </header>
                <main className="dashboard-grid">
                    <div className="dashboard-card full-width">
                        <h2>Order Volume</h2>
                        {orderVolume ? <Line data={orderVolume} /> : <p>Loading chart...</p>}
                    </div>
                    <div className="dashboard-card full-width">
                        <h2>Detected Anomalies</h2>
                        <div className="anomaly-list">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Reason</th>
                                        <th>Date</th>
                                        <th>Severity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {anomalies.map(anomaly => (
                                        <tr key={anomaly.id}>
                                            <td>{anomaly.order_id}</td>
                                            <td>{anomaly.reason}</td>
                                            <td>{anomaly.date}</td>
                                            <td><span className={`severity severity-${anomaly.severity.toLowerCase()}`}>{anomaly.severity}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        );
    }
}

export default Dashboard;
