return {
    big = 3,
    title = '第3大关：千里走单骑',
    bgm = 'bgm/battle_2.ogg',
    story = '', #'一路过五关斩六将，渡河后孙乾报信，收周仓、关平，遇赵云，最终古城会。',
    smalls = {
      {
        sub = '第1小关：东岭关',
        story = '关羽得知刘备下落，封金挂印，护送二位嫂嫂离开许都。\n\n关羽一行来到东岭关，守将孔秀拦路索要通关文书。',
        player = {'关羽', '赤兔马', '甘夫人', '糜夫人', '车仗护卫'},
        enemies = {'孔秀', '守军', '步兵', '弓手', '枪兵'},
        enemyStats = {
          ['守军'] = {level=1, top=2, bottom=1, left=3, right=2},
          ['步兵'] = {level=1, top=3, bottom=3, left=4, right=4},
          ['弓手'] = {level=1, top=5, bottom=4, left=5, right=5},
          ['枪兵'] = {level=1, top=5, bottom=3, left=5, right=3},
        },
      },
      {
        sub = '第2小关：洛阳关',
        story = '洛阳太守韩福与牙将孟坦设伏，关羽力斩二将。',
        player = {'关羽', '赤兔马', '甘夫人', '糜夫人', '车仗护卫'},
        enemies = {'韩福', '孟坦', '守军', '步兵', '弓手'},
        enemyStats = {
          ['守军'] = {level=1, top=2, bottom=4, left=3, right=2},
          ['步兵'] = {level=1, top=5, bottom=5, left=5, right=5},
          ['弓手'] = {level=1, top=4, bottom=2, left=4, right=4},
        },
      },
      {
        sub = '第3小关：汜水关',
        story = '汜水关守将卞喜假意设宴，暗藏刀斧手，被关羽识破。',
        player = {'关羽', '赤兔马', '甘夫人', '糜夫人', '车仗护卫'},
        enemies = {'卞喜', '刀斧手', '伏兵', '步兵', '弓手'},
        enemyStats = {
          ['刀斧手'] = {level=1, top=2, bottom=2, left=2, right=3},
          ['伏兵'] = {level=1, top=4, bottom=4, left=5, right=4},
          ['步兵'] = {level=1, top=4, bottom=5, left=5, right=5},
          ['弓手'] = {level=1, top=3, bottom=5, left=3, right=5},
        },
      },
      {
        sub = '第4小关：荥阳关',
        story = '荥阳太守王植欲放火烧馆驿，关羽连夜突围斩王植。',
        player = {'关羽', '赤兔马', '甘夫人', '糜夫人', '车仗护卫'},
        enemies = {'王植', '守军', '步兵', '弓手', '枪兵'},
        enemyStats = {
          ['守军'] = {level=1, top=2, bottom=3, left=3, right=2},
          ['步兵'] = {level=1, top=1, bottom=3, left=3, right=1},
          ['弓手'] = {level=1, top=4, bottom=5, left=4, right=5},
          ['枪兵'] = {level=1, top=3, bottom=2, left=3, right=3},
        },
      },
      {
        sub = '第5小关：黄河渡口',
        story = '关羽抵达黄河渡口，守将秦琪拒不放行，被关羽斩杀。',
        player = {'关羽', '赤兔马', '甘夫人', '糜夫人', '车仗护卫'},
        enemies = {'秦琪', '守军', '步兵', '弓手', '枪兵'},
        enemyStats = {
          ['守军'] = {level=1, top=1, bottom=1, left=2, right=1},
          ['步兵'] = {level=1, top=4, bottom=5, left=4, right=5},
          ['弓手'] = {level=1, top=3, bottom=2, left=3, right=3},
          ['枪兵'] = {level=1, top=5, bottom=5, left=4, right=4},
        },
      },
    }
}
