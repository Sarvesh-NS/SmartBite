import { Link } from 'react-router-dom';

export default function OrdersPage({ orders, nextOrderStatus, deleteOrder }) {
  return (
    <div className="page">
      <h1 className="page-title">My Orders &amp; Tracking</h1>
      <p className="page-subtitle">View your orders and click &quot;Next Status&quot; to update tracking</p>

      {orders.length === 0 ? (
        <div className="card center-box">
          <p className="empty-text">No orders placed yet.</p>
          <Link to="/menu" className="btn">Go to Menu</Link>
        </div>
      ) : (
        <div className="grid-2">
          {orders.map((order) => {
            const isDone = order.status === 'Delivered' || order.status === 'Completed';
            return (
              <div className="card" key={order.id}>
                <span className={`badge ${isDone ? '' : 'badge-gold'}`}>{order.status}</span>
                <h3>Order ID: {order.orderId || order.id}</h3>
                <p><strong>Name:</strong> {order.customerName} ({order.phone})</p>
                <p><strong>Items:</strong> {(order.items || []).join(', ')}</p>
                <p><strong>Type:</strong> {order.orderType} | <strong>Payment:</strong> {order.payment}</p>
                <p><strong>Address:</strong> {order.address}</p>
                <p><strong>Total:</strong> ₹{order.total}</p>
                <p><strong>Date:</strong> {order.date}</p>
                <div className="action-row">
                  {!isDone && (
                    <button className="btn btn-small" onClick={() => nextOrderStatus(order)}>
                      Next Status
                    </button>
                  )}
                  <button className="btn btn-danger btn-small" onClick={() => deleteOrder(order.id)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="center-box">
        <Link to="/menu" className="btn btn-gold">Order More Food</Link>
      </div>
    </div>
  );
}
