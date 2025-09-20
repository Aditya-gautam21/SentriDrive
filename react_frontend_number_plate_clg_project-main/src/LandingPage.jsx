import React, { useState } from 'react';
import { Table, Button, TextInput, Modal, Group, Select } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

const LandingPage = () => {
  // Dummy data
  const [data, setData] = useState([
    { id: 1, vehicleNumber: 'ABC1234', date: '2024-10-01', time: '10:30 AM', location: 'Location A' },
    { id: 2, vehicleNumber: 'XYZ5678', date: '2024-10-02', time: '11:00 AM', location: 'Location B' },
    // Add up to 50 entries
  ]);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredData, setFilteredData] = useState(data);
  const [alertNumber, setAlertNumber] = useState('');
  const [opened, { open, close }] = useDisclosure(false);

  // Sorting and Filtering functions
  const handleSearch = (term) => {
    const result = data.filter(
      (entry) =>
        entry.vehicleNumber.toLowerCase().includes(term.toLowerCase()) ||
        entry.location.toLowerCase().includes(term.toLowerCase()) ||
        entry.date.includes(term)
    );
    setFilteredData(result);
  };

  const handleSortByDate = () => {
    const sorted = [...filteredData].sort((a, b) => new Date(a.date) - new Date(b.date));
    setFilteredData(sorted);
  };

  const handleCreateAlert = () => {
    console.log('Alert created for vehicle number:', alertNumber);
    close();
  };

  // Table component
  const rows = filteredData.map((entry, index) => (
    <tr key={entry.id}>
      <td>{index + 1}</td>
      <td>{entry.vehicleNumber}</td>
      <td>{entry.date}</td>
      <td>{entry.time}</td>
      <td>{entry.location}</td>
    </tr>
  ));

  return (
    <div style={{ padding: '20px' }}>
      <h1>Number Plate Detection System</h1>

      {/* Search and Filter Section */}
      <Group mb="md" grow>
        <TextInput
          placeholder="Search by vehicle number, date, or location"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            handleSearch(e.target.value);
          }}
        />
        <Button onClick={handleSortByDate}>Sort by Date</Button>
      </Group>

      {/* Table Section */}
      <Table highlightOnHover>
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Vehicle Number</th>
            <th>Date</th>
            <th>Time</th>
            <th>Location</th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </Table>

      {/* Create Alert Button */}
      <Button mt="md" onClick={open}>
        Create Alert
      </Button>

      {/* Modal for Creating Alert */}
      <Modal opened={opened} onClose={close} title="Create Alert">
        <Select
          label="Select Vehicle Number"
          placeholder="Choose a vehicle"
          data={filteredData.map((entry) => ({ value: entry.vehicleNumber, label: entry.vehicleNumber }))}
          value={alertNumber}
          onChange={setAlertNumber}
        />
        <Button fullWidth mt="md" onClick={handleCreateAlert}>
          Create Alert
        </Button>
      </Modal>
    </div>
  );
};

export default LandingPage;
