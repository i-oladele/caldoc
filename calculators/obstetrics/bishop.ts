import { scoreCalculator } from '@/calculators/score';

export const bishopConfig = scoreCalculator({
  id: 'bishop',
  name: 'Bishop Score',
  description: 'How ready the cervix is for induction of labour.',
  category: 'obstetrics',
  items: [
    { id: 'dilatation', label: 'Dilatation', options: [['Closed', 0], ['1 to 2 cm', 1], ['3 to 4 cm', 2], ['5 cm or more', 3]] },
    { id: 'effacement', label: 'Effacement', options: [['0 to 30%', 0], ['40 to 50%', 1], ['60 to 70%', 2], ['80% or more', 3]] },
    { id: 'station', label: 'Station', options: [['−3', 0], ['−2', 1], ['−1 or 0', 2], ['+1 or +2', 3]] },
    { id: 'consistency', label: 'Consistency', options: [['Firm', 0], ['Medium', 1], ['Soft', 2]] },
    { id: 'position', label: 'Position', options: [['Posterior', 0], ['Mid', 1], ['Anterior', 2]] },
  ],
  bands: [
    { min: 0, label: 'Unfavourable cervix', detail: 'Ripen the cervix before induction, with a prostaglandin or a balloon catheter. Avoid prostaglandins after a previous caesarean section.', status: 'warning' },
    { min: 6, label: 'Intermediate', detail: 'Induction may work; ripening can still help, above all in a first pregnancy.', status: 'warning' },
    { min: 8, label: 'Favourable cervix', detail: 'The chance of vaginal birth after induction is similar to that after spontaneous labour. Consider rupture of membranes and oxytocin.', status: 'success' },
  ],
  resultUnit: 'points (0-13)',
  references: [
    'Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266-268.',
    'ACOG Practice Bulletin No. 107: Induction of labor. Obstet Gynecol. 2009;114(2 Pt 1):386-397.',
  ],
});

export default bishopConfig;
