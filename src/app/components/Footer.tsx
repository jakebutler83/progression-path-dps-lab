import React, { useState } from 'react';
import { IconBrandGithub } from '@tabler/icons-react';
import { observer } from 'mobx-react-lite';
import Modal from '@/app/components/generic/Modal';
import LazyImage from '@/app/components/generic/LazyImage';
import power from '@/public/img/misc/power.webp';
import { useStore } from '@/state/RootStore';

const Footer: React.FC = observer(() => {
  const store = useStore();
  const { manualMode } = store.preferences;
  const [manualIsOpen, setManualIsOpen] = useState(false);
  return (
    <div className="lab-footer">
      <p>
        <strong>Progression Path DPS Lab</strong>
        {' '}
        · Independent GPL-3.0 fork. Original calculator by Weird Gloop and OSRS Wiki contributors. Not affiliated with or endorsed by Jagex, RuneLite or the OSRS Wiki.
      </p>
      <div className="lab-footer-links">
        <a href={`https://github.com/jakebutler83/progression-path-dps-lab/archive/${process.env.GIT_SHA || 'refs/heads/main'}.zip`} target="_blank" rel="noopener noreferrer">Download this build’s source</a>
        <a href="https://github.com/jakebutler83/progression-path-dps-lab" target="_blank" rel="noopener noreferrer">Public fork &amp; changes</a>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/LICENSE.txt`}>GPL-3.0 licence</a>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/FORK-NOTICE.md`}>Fork notices &amp; changes</a>
        <a href="https://oldschool.runescape.wiki/w/RuneScape:Copyrights" target="_blank" rel="noopener noreferrer">Game data &amp; image credits</a>
      </div>
      <p className="my-3">Calculations and setup imports stay in this browser. Companion import uses the selected character’s latest Progression Path sync, not a local connection to RuneLite. Hiscores lookup is a separate, user-triggered request. This tool models damage—not Hardcore safety, encounter downtime or every future mechanic.</p>
      <div className="max-w-7xl mx-auto flex gap-4 justify-between flex-wrap">
        <div className="flex gap-2 items-center">
          <div>
            &copy;
            {' '}
            {new Date().getFullYear()}
            {' '}
            <a href="https://weirdgloop.org" target="_blank" rel="noreferrer">Weird Gloop</a>
          </div>
          <a
            className="flex border rounded-full p-0.5 border-gray-400"
            href="https://github.com/weirdgloop/osrs-dps-calc"
            target="_blank"
            aria-label="Visit the GitHub repo"
            rel="noreferrer"
          >
            <IconBrandGithub size={15} />
          </a>
          {process.env.GIT_SHA && (
            <a href={`https://github.com/jakebutler83/progression-path-dps-lab/tree/${process.env.GIT_SHA}`} target="_blank" rel="noreferrer">
              {`${process.env.GIT_SHA_SHORT}${process.env.GIT_DIRTY === 'true' ? '*' : ''}`}
            </a>
          )}
        </div>
        <div>
          <button
            type="button"
            className="underline"
            onClick={() => {
              if (manualMode) {
                store.preferences.update({ manualMode: false });
              } else {
                setManualIsOpen(true);
              }
            }}
          >
            {manualMode ? 'Disable' : 'Enable'}
            {' '}
            manual mode
          </button>
          {' '}
          &#183;
          {' '}
          <a href="https://progressionpath.netlify.app/privacy.html" target="_blank" rel="noopener noreferrer">Progression Path privacy</a>
          {' '}
          &#183;
          {' '}
          <a href="https://progressionpath.netlify.app/terms.html" target="_blank" rel="noopener noreferrer">Terms</a>
          {' '}
          &#183;
          {' '}
          <a href="https://oldschool.runescape.wiki" target="_blank" rel="noreferrer">OSRS Wiki</a>
        </div>
      </div>
      <Modal
        isOpen={manualIsOpen}
        setIsOpen={setManualIsOpen}
        title="Manual mode"
        hideCloseButton
        footerChildren={(
          <>
            <button
              type="button"
              className="btn text-sm"
              onClick={() => setManualIsOpen(false)}
            >
              No, keep disabled
            </button>
            <button
              type="button"
              className="btn text-sm"
              onClick={() => {
                store.preferences.update({ manualMode: true });
                setManualIsOpen(false);
              }}
            >
              Enable manual mode
            </button>
          </>
        )}
      >
        <div className="flex gap-4">
          <div>
            <LazyImage src={power.src} width={100} />
          </div>
          <div className="text-sm">
            <p>
              Manual mode allows you to edit various player stats and equipment bonuses manually.
              This is
              {' '}
              <strong>likely</strong>
              {' '}
              to cause the calculator to exhibit unexpected behaviour.
              We recommend keeping it off if you don&apos;t know what you&apos;re doing.
            </p>
            <p className="mt-2">Are you sure you want to turn this on?</p>
          </div>
        </div>
      </Modal>

    </div>
  );
});

export default Footer;
