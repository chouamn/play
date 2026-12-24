import { Page } from '@playwright/test';
import { CommonPage } from './CommonPage';
import { LoginPage } from './LoginPage';
import { ConfirmPage } from './ConfirmPage';
import { VerifyAddressPage } from './VerifyAddressPage';
import { RespondentPage } from './RespondentPage';
import { PopcountPage } from './PopcountPage';
import { UndercountPage } from './UndercountPage';
import { HomePage } from './HomePage';
import { DashboardPage } from './DashboardPage';
import { SexPage } from './SexPage';
import { AgedobPage } from './AgedobPage';
import { AianPage } from './AianPage';
import { OvercountPage } from './OvercountPage';

// Creates every page object once, so step files reach all pages from one place:
// this.pages.common, this.pages.login, this.pages.confirm, this.pages.verifyAddress, and so on.
//
// To add a new page:
//   1. Import it at the top of this file.
//   2. Add a readonly field for it (e.g. readonly nextScreen: NextScreenPage;).
//   3. Add one line in the constructor (e.g. this.nextScreen = new NextScreenPage(page);).
//      If the page needs shared elements (Help, Next, Close), it makes its own CommonPage
//      inside its constructor: const common = new CommonPage(page); (see ConfirmPage).
export class PageManager {
  readonly common: CommonPage;
  readonly login: LoginPage;
  readonly confirm: ConfirmPage;
  readonly verifyAddress: VerifyAddressPage;
  readonly respondent: RespondentPage;
  readonly popcount: PopcountPage;
  readonly undercount: UndercountPage;
  readonly home: HomePage;
  readonly dashboard: DashboardPage;
  readonly sex: SexPage;
  readonly agedob: AgedobPage;
  readonly aian: AianPage;
  readonly overcount: OvercountPage;

  // Creates each page object, all sharing the same browser page.
  constructor(page: Page) {
    this.common = new CommonPage(page);
    this.login = new LoginPage(page);
    // ConfirmPage makes its own CommonPage for the shared Help, Next and Close elements.
    this.confirm = new ConfirmPage(page);
    this.verifyAddress = new VerifyAddressPage(page);
    this.respondent = new RespondentPage(page);
    this.popcount = new PopcountPage(page);
    this.undercount = new UndercountPage(page);
    this.home = new HomePage(page);
    this.dashboard = new DashboardPage(page);
    this.sex = new SexPage(page);
    this.agedob = new AgedobPage(page);
    this.aian = new AianPage(page);
    this.overcount = new OvercountPage(page);
  }
}
