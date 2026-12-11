return {
    big = 5,
    title = '第5大关：诸葛亮出山',
    bgms = {'bgm/battle_2.ogg', 'bgm/battle_3.ogg'},
    story = '诸葛亮初出茅庐，于博望坡、新野连施火攻，长坂坡掩护军民突围。',
    smalls = {
      {
        sub = '第1小关：火烧博望坡',
        story = '诸葛亮初出茅庐，于博望坡以火攻大破夏侯惇。',
        player = {'刘备', '关羽', '张飞', '赵云', '诸葛亮'},
        enemies = {'夏侯惇', '李典', '于禁', '步兵', '弓手'},
        enemyStats = {
          ['夏侯惇'] = {level=7, top=7, bottom=5, left=8, right=5},
          ['李典'] = {level=5, top=5, bottom=7, left=4, right=5},
          ['于禁'] = {level=6, top=5, bottom=8, left=4, right=6},
          ['步兵'] = {level=1, top=3, bottom=3, left=4, right=3},
          ['弓手'] = {level=1, top=2, bottom=3, left=1, right=1},
        },
      },
      {
        sub = '第2小关：火烧新野',
        story = '曹军再犯新野，诸葛亮火烧新野，掩护百姓撤离。',
        player = {'刘备', '关羽', '张飞', '赵云', '诸葛亮'},
        enemies = {'曹仁', '曹洪', '许褚', '步兵', '弓手'},
      },
      {
        sub = '第3小关：长坂坡突围战',
        story = '刘备军于长坂坡被曹军追上，赵云单骑救主，张飞据水断桥。',
        player = {'刘备', '赵云', '张飞', '诸葛亮', '糜竺'},
        female = {'甘夫人', '糜夫人'},
        enemies = {'追兵', '夏侯杰', '骑兵', '步兵', '弓手'},
      },
    }
}
