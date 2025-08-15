import React, { useContext } from 'react';
import SystemStatusContext from '../../context/SystemStatusContext';

const SystemStatusWidget = () => {
  const { systemStatus } = useContext(SystemStatusContext);

  return (
    <div className="widget-card p-6 text-foreground">
      <h3 className="text-lg font-semibold mb-4">System Status</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span>System Health</span>
          <span>{systemStatus.health}</span>
        </div>
        <div className="flex justify-between">
          <span>Storage Free</span>
          <span>{systemStatus.storage}</span>
        </div>
        <div className="flex justify-between">
          <span>CPU Temp</span>
          <span>{systemStatus.cpuTemp}</span>
        </div>
        <div className="flex justify-between">
          <span>System Voltage</span>
          <span>{systemStatus.voltage}</span>
        </div>
      </div>
    </div>
  );
};

export default SystemStatusWidget;
