import type {ClientForm} from '@stasiosdesign/sanity-cms'
import {caseStudies} from './case-studies'
import {pageStrategy} from './page-strategy'
import {testimonials} from './testimonials'

/* The forms ADDD fills in, in the order Collaboration lists them. Each is
   a file here, made and changed in code, and only when one is asked for; the
   Studio shares them and shows the answers (the CMS package's README,
   "Client forms").

   They are served with the Studio, so anyone can read them: never anything
   confidential in one. Once a form has been shared, its id and its
   questions' ids stay as they are, whatever else changes: the answers are
   kept under them. */
export const FORMS: ClientForm[] = [pageStrategy, caseStudies, testimonials]
