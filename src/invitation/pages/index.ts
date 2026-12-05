import CelebrationsPage from './CelebrationsPage';
import DetailsPage from './DetailsPage';
import EntryPage from './EntryPage';
import RsvpPage from './RsvpPage';
import WelcomePage from './WelcomePage';

export interface PageProps {
  active: boolean;
  settled?: boolean;
  opened?: boolean;
  onEnter?: () => void;
}

/** The five invitation pages, starting with the interactive wax-seal Entry gate. */
export const pages = [EntryPage, WelcomePage, DetailsPage, CelebrationsPage, RsvpPage];
export const pageKeys = ['entry', 'cover', 'details', 'celebrations', 'rsvp'];
