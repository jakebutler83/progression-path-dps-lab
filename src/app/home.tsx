'use client';

import type { NextPage } from 'next';
import MonsterContainer from '@/app/components/monster/MonsterContainer';
import { Tooltip } from 'react-tooltip';
import React, { Suspense } from 'react';
import { ToastContainer } from 'react-toastify';
import PlayerContainer from '@/app/components/player/PlayerContainer';
import PlayerVsNPCResultsContainer from '@/app/components/results/PlayerVsNPCResultsContainer';
import InitialLoad from '@/app/components/InitialLoad';
import GlobalHotkeys from '@/app/components/GlobalHotkeys';
import ManualModeBanner from '@/app/components/manual/ManualModeBanner';
import LoadoutComparison from '@/app/components/results/LoadoutComparison';
import TtkComparison from '@/app/components/results/TtkComparison';
import DebugPanels from '@/app/components/results/DebugPanels';
import NPCVersusPlayerResultsContainer from '@/app/components/results/NPCVersusPlayerResultsContainer';
import LabOverview from './components/LabOverview';
import LabImport from './components/LabImport';
import ProgressionBridge from './components/ProgressionBridge';

const Home: NextPage = () => (
  <div className="lab-page">
    <ProgressionBridge />
    <ManualModeBanner />
    <GlobalHotkeys />
    <Suspense>
      <InitialLoad />
    </Suspense>
    <LabOverview />
    <LabImport />
    <div className="lab-workbench" id="lab-workbench">
      <div className="lab-combat-grid">
        <section className="lab-column lab-player">
          <h2 className="lab-step">
            <b>01</b>
            Your loadout
          </h2>
          <PlayerContainer />
        </section>
        <section className="lab-column lab-monster">
          <h2 className="lab-step">
            <b>02</b>
            Your target
          </h2>
          <MonsterContainer />
        </section>
        <section className="lab-column lab-results">
          <h2 className="lab-step">
            <b>03</b>
            Your edge
          </h2>
          <PlayerVsNPCResultsContainer />
        </section>
      </div>
    </div>
    {/* Additional graphs and stuff */}
    <div className="max-w-[1420px] mx-auto mb-8">
      <LoadoutComparison />
      <TtkComparison />
      <NPCVersusPlayerResultsContainer />
      <DebugPanels />
    </div>
    <Tooltip id="tooltip" />
    <Tooltip id="tooltip-warning" />
    <ToastContainer
      position="bottom-right"
      hideProgressBar
      draggable={false}
      limit={3}
      closeButton={false}
      className="text-sm"
    />
  </div>
);

export default Home;
