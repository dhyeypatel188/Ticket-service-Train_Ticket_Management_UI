import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import TrainSearchPanel from './TrainSearchPanel';
import UserTicketsPlaceholder from './UserTicketsPlaceholder';
import { post } from '../utils/api';
import Loader from './Loader';

const HomePage = () => {
  const [trains, setTrains] = useState([]);
  const [lastSearchDate, setLastSearchDate] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const navigate = useNavigate();

  const handleTrainClick = (train) => {
    navigate('/user-tickets', { state: { train, journeyDate: lastSearchDate } });
  };

  const handleSearch = async (searchParams) => {
    setSearching(true);
    setSearchError("");
    setTrains([]);
    try {
      const res = await post('/findTrain', searchParams);
      setTrains(res.responseObject?.data || []);
      setLastSearchDate(searchParams.travelDate || "");
    } catch (err) {
      setSearchError('No trains found or error searching trains.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left: Search Panel */}
        <div className="md:col-span-2">
          <TrainSearchPanel onSearch={handleSearch} />
          {searching && <Loader fullscreen={true} overlay="none" />}
          {searchError && <div className="text-red-600 mt-2">{searchError}</div>}
          {trains.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Available Trains</h3>
              <ul className="bg-white rounded-lg shadow divide-y">
                {trains.map((train, idx) => (
                  <li key={idx} className="p-4 flex items-center gap-4 hover:bg-indigo-50 cursor-pointer transition" style={{fontSize: '1.1em'}} onClick={() => handleTrainClick(train)} tabIndex={0} onKeyPress={e => { if (e.key === 'Enter' || e.key === ' ') handleTrainClick(train); }}>
                    <span role="img" aria-label="train">🚆</span>
                    <span style={{fontWeight: 500}}>{train.departure_station_name || train.departure_station_id}</span>
                    <span style={{margin: '0 8px', color: '#888'}}>&rarr;</span>
                    <span style={{fontWeight: 500}}>{train.arrival_station_name || train.arrival_station_id}</span>
                    <span style={{marginLeft: 'auto', color: '#555'}}>
                      {train.departure_time} - {train.arrival_time}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {/* Right: User Tickets Placeholder */}
        <div>
          {/* Only show UserTicketsPlaceholder if a train is selected (from search) */}
          {trains.length > 0 && location.state?.train && <UserTicketsPlaceholder />}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
