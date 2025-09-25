(() => {
      const suits = ["♠","♥","♦","♣"];
      const values = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
    
      let deck = [];
      let player = [], dealer = [];
      let bank = 1000;
      let bet = 50;
      let inRound = false;
      let playerStands = false;
    
      const ui = {
        dealerCards: document.getElementById('dealer-cards'),
        playerCards: document.getElementById('player-cards'),
        dealerScore: document.getElementById('dealer-score'),
        playerScore: document.getElementById('player-score'),
        bank: document.getElementById('bank'),
        bet: document.getElementById('bet'),
        betValue: document.getElementById('bet-value'),
        message: document.getElementById('message'),
        deal: document.getElementById('deal'),
        hit: document.getElementById('hit'),
        stand: document.getElementById('stand'),
        double: document.getElementById('double'),
      };
    
      function buildDeck() {
        deck = [];
        for (const s of suits) {
          for (const v of values) {
            deck.push({suit:s, value:v});
          }
        }
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
      }
    
      function cardPoints(v) {
        if (v === 'A') return 11;
        if (['K','Q','J'].includes(v)) return 10;
        return parseInt(v, 10);
      }
    
      function handValue(hand) {
        let total = 0, aces = 0;
        for (const c of hand) {
          total += cardPoints(c.value);
          if (c.value === 'A') aces++;
        }
        while (total > 21 && aces > 0) {
          total -= 10;
          aces--;
        }
        return total;
      }
    
      function createCardEl(card, hidden=false) {
        const el = document.createElement('div');
        el.className = 'card' + ((card.suit==='♥' || card.suit==='♦') ? ' red' : '');
        if (hidden) {
          el.classList.add('back');
          return el;
        }
        const cornerTL = document.createElement('div');
        cornerTL.className = 'corner tl';
        cornerTL.textContent = card.value + ' ' + card.suit;
    
        const cornerBR = document.createElement('div');
        cornerBR.className = 'corner br';
        cornerBR.textContent = card.value + ' ' + card.suit;
    
        const suit = document.createElement('div');
        suit.className = 'suit';
        suit.textContent = card.suit;
    
        el.appendChild(cornerTL);
        el.appendChild(suit);
        el.appendChild(cornerBR);
        return el;
      }
    
      function render() {
        ui.playerCards.innerHTML = '';
        ui.dealerCards.innerHTML = '';
    
        dealer.forEach((c, i) => {
          const hidden = (i === 1 && inRound && !playerStands);
          ui.dealerCards.appendChild(createCardEl(c, hidden));
        });
    
        player.forEach(c => ui.playerCards.appendChild(createCardEl(c)));
    
        const dVal = (inRound && !playerStands) ? cardPoints(dealer[0].value) : handValue(dealer);
        ui.dealerScore.textContent = dVal;
        ui.playerScore.textContent = handValue(player);
    
        ui.bank.textContent = `€ ${bank.toLocaleString('nl-NL')}`;
        ui.betValue.textContent = `€ ${bet}`;
    
        ui.hit.disabled = !inRound || playerStands;
        ui.stand.disabled = !inRound || playerStands;
        ui.double.disabled = !inRound || player.length !== 2 || bet*2>bank;
        ui.deal.disabled = inRound || bet>bank;
      }
    
      function setMessage(t) { ui.message.textContent = t || ''; }
    
      function deal() {
        if (inRound) return;
        if (bet > bank) { setMessage('Onvoldoende saldo voor deze inzet.'); return; }
        inRound = true; playerStands = false; setMessage('');
    
        bank -= bet;
        buildDeck();
        player = [deck.pop(), deck.pop()];
        dealer = [deck.pop(), deck.pop()];
    
        render();
    
        const p = handValue(player);
        const d = handValue(dealer);
        if (p === 21 || d === 21) {
          settle();
        }
      }
    
      function hit() {
        if (!inRound || playerStands) return;
        player.push(deck.pop());
        render();
        if (handValue(player) > 21) settle();
      }
    
      function stand() {
        if (!inRound) return;
        playerStands = true;
        while (handValue(dealer) < 17) dealer.push(deck.pop());
        settle();
      }
    
      function doubleDown() {
        if (!inRound || player.length !== 2 || bet*2>bank) return;
        bank -= bet;
        bet *= 2;
        player.push(deck.pop());
        playerStands = true;
        while (handValue(dealer) < 17) dealer.push(deck.pop());
        settle(true);
      }
    
      function payout(mult) {
        const win = Math.round(bet * mult);
        bank += win;
      }
    
      function settle() {
        const p = handValue(player);
        const d = handValue(dealer);
        let outcome = '';
    
        playerStands = true;
        inRound = false;
    
        if (p > 21) {
          outcome = 'Bust! Je verliest.';
        } else if (d > 21) {
          payout(2); outcome = 'Dealer bust — jij wint!';
        } else if (p === 21 && player.length === 2 && !(d === 21 && dealer.length === 2)) {
          payout(2.5); outcome = 'Blackjack! Uitbetaling 3:2.';
        } else if (d === 21 && dealer.length === 2 && !(p === 21 && player.length === 2)) {
          outcome = 'Dealer heeft blackjack.';
        } else if (p > d) {
          payout(2); outcome = 'Gewonnen!';
        } else if (p < d) {
          outcome = 'Verloren.';
        } else {
          payout(1); outcome = 'Gelijkspel (push). Inzet terug.';
        }
    
        setMessage(outcome);
        render();
        bet = parseInt(ui.bet.value, 10);
        render();
      }
    
      ui.bet.addEventListener('input', (e) => {
        bet = parseInt(e.target.value, 10);
        ui.betValue.textContent = `€ ${bet}`;
        render();
      });
    
      ui.deal.addEventListener('click', deal);
      ui.hit.addEventListener('click', hit);
      ui.stand.addEventListener('click', stand);
      ui.double.addEventListener('click', doubleDown);
    
      ui.bet.value = bet;
      render();
    })();