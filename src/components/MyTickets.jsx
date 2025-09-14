import React from 'react';

const MyTickets = () => {
  const tickets = [
    { id: 'TK12345', from: 'New York', to: 'Boston', date: '2023-07-20', time: '08:30 AM', price: '$79.99', status: 'Confirmed' },
    { id: 'TK67890', from: 'Chicago', to: 'Washington D.C.', date: '2023-07-22', time: '10:15 AM', price: '$129.99', status: 'Confirmed' },
    { id: 'TK54321', from: 'Los Angeles', to: 'San Francisco', date: '2023-07-25', time: '02:45 PM', price: '$59.99', status: 'Cancelled' }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Tickets</h1>
      
      <div className="space-y-6">
        {tickets.map(ticket => (
          <div key={ticket.id} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold text-gray-800">Ticket #{ticket.id}</h3>
                <p className="text-gray-600">{ticket.from} → {ticket.to}</p>
              </div>
              <div className="flex items-center">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${ticket.status === 'Confirmed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {ticket.status}
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div>
                <p className="text-sm text-gray-500">Date & Time</p>
                <p className="font-medium">{ticket.date} at {ticket.time}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Price</p>
                <p className="font-medium">{ticket.price}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Actions</p>
                <div className="flex space-x-2">
                  <button className="text-indigo-600 hover:text-indigo-800 font-medium">View</button>
                  <button className="text-indigo-600 hover:text-indigo-800 font-medium">Download</button>
                  {ticket.status === 'Confirmed' && (
                    <button className="text-red-600 hover:text-red-800 font-medium">Cancel</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyTickets;
