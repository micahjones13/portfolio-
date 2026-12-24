import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Client-side navigation doesn't scroll by itself: go to the #section when
 * there is one, otherwise to the top. Back/forward is left to the browser.
 */
export const useScrollToHash = () => {
  const { hash, key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const isHistoryMove = navigationType === 'POP' && !isFirstLoad.current;
    isFirstLoad.current = false;
    if (isHistoryMove) return;

    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else if (navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [hash, key, pathname, navigationType]);
};
